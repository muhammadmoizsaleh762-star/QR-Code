import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  INITIAL_MENU_ITEMS,
  INITIAL_TABLES,
  INITIAL_ORDERS,
  INITIAL_SERVICE_REQUESTS,
} from './src/data/mockMenu.ts';
import { Order, RestaurantTable, ServiceRequest, MenuItem } from './src/types/restaurant.ts';
import {
  getDbMenuItems,
  toggleDbMenuItemAvailability,
  getDbTables,
  getDbOrders,
  createDbOrder,
  updateDbOrderStatus,
  getDbServiceRequests,
  createDbServiceRequest,
  resolveDbServiceRequest,
  seedCloudSqlIfEmpty,
  resetCloudSqlToDefaults,
} from './src/db/queries.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.resolve(__dirname, '.mirchi360_db.json');

// Persistent state store
interface ServerState {
  orders: Order[];
  tables: RestaurantTable[];
  serviceRequests: ServiceRequest[];
  menuItems: MenuItem[];
}

function loadInitialState(): ServerState {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      if (parsed.orders && parsed.tables && parsed.menuItems) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Could not load existing bistro DB file, using defaults', err);
  }

  return {
    orders: INITIAL_ORDERS,
    tables: INITIAL_TABLES,
    serviceRequests: INITIAL_SERVICE_REQUESTS,
    menuItems: INITIAL_MENU_ITEMS,
  };
}

const state: ServerState = loadInitialState();

function saveState() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to save bistro state to disk', err);
  }
}

// Active SSE client connections for real-time live cross-device sync
const sseClients = new Set<Response>();

function broadcast(event: { type: string; payload: unknown }) {
  const data = `data: ${JSON.stringify(event)}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(data);
    } catch {
      sseClients.delete(client);
    }
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // CORS headers for multi-device cross-origin testing & credentials
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
    } else {
      res.setHeader('Access-Control-Allow-Origin', '*');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Cache-Control, X-Requested-With');
    if (req.method === 'OPTIONS') {
      res.sendStatus(200);
      return;
    }
    next();
  });

  // --- Real-Time Server-Sent Events (SSE) Endpoint ---
  app.get('/api/events', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    // Initial connection ack
    res.write(`data: ${JSON.stringify({ type: 'CONNECTED', timestamp: Date.now() })}\n\n`);

    sseClients.add(res);

    // Heartbeat ping every 15s to keep connections alive through proxies
    const keepAliveInterval = setInterval(() => {
      try {
        res.write(': keepalive\n\n');
      } catch {
        clearInterval(keepAliveInterval);
        sseClients.delete(res);
      }
    }, 15000);

    req.on('close', () => {
      clearInterval(keepAliveInterval);
      sseClients.delete(res);
    });
  });

  // Seed PostgreSQL database with initial tables and menu items if empty
  seedCloudSqlIfEmpty().catch((err) => {
    console.warn('[Cloud SQL] Lazy init seed skipped or deferred:', err);
  });

  // --- API Routes (Cloud SQL PostgreSQL with resilient fallback) ---

  // Full state snapshot
  app.get('/api/state', async (_req: Request, res: Response) => {
    try {
      const [sqlOrders, sqlTables, sqlRequests, sqlMenu] = await Promise.all([
        getDbOrders(),
        getDbTables(),
        getDbServiceRequests(),
        getDbMenuItems(),
      ]);

      if (sqlMenu.length > 0 && sqlTables.length > 0) {
        // Merge SQL orders with any local orders in state so newly posted orders are never lost
        const sqlOrderIds = new Set(sqlOrders.map((o) => o.id));
        const mergedOrders = [...sqlOrders];
        for (const localOrd of state.orders) {
          if (!sqlOrderIds.has(localOrd.id)) {
            mergedOrders.push(localOrd);
          }
        }

        state.orders = mergedOrders;
        state.tables = sqlTables;
        state.serviceRequests = sqlRequests;
        state.menuItems = sqlMenu;
        res.json({
          orders: mergedOrders,
          tables: sqlTables,
          serviceRequests: sqlRequests,
          menuItems: sqlMenu,
        });
        return;
      }
    } catch (err) {
      console.warn('[Cloud SQL] Using fallback memory state for /api/state:', err);
    }

    res.json({
      orders: state.orders,
      tables: state.tables,
      serviceRequests: state.serviceRequests,
      menuItems: state.menuItems,
    });
  });

  // Orders
  app.get('/api/orders', async (_req: Request, res: Response) => {
    try {
      const sqlOrders = await getDbOrders();
      if (sqlOrders.length > 0) {
        state.orders = sqlOrders;
        res.json(sqlOrders);
        return;
      }
    } catch (err) {
      console.warn('[Cloud SQL] Using fallback memory state for /api/orders:', err);
    }
    res.json(state.orders);
  });

  app.post('/api/orders', async (req: Request, res: Response) => {
    const body = req.body;
    if (!body || !body.items || !Array.isArray(body.items)) {
      res.status(400).json({ error: 'Invalid order payload' });
      return;
    }

    const newOrder: Order = {
      ...body,
      id: body.id || `order-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      orderNumber: body.orderNumber || `#M360-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: body.createdAt || Date.now(),
      updatedAt: body.updatedAt || Date.now(),
    };

    let savedOrder = newOrder;
    try {
      savedOrder = await createDbOrder(newOrder);
    } catch (err) {
      console.warn('[Cloud SQL] Failed to save order to PostgreSQL, using fallback:', err);
    }

    // Keep fallback cache in sync
    state.orders = [savedOrder, ...state.orders.filter((o) => o.id !== savedOrder.id)];
    state.tables = state.tables.map((t) =>
      t.number === savedOrder.tableNumber ? { ...t, status: 'occupied' } : t
    );
    saveState();

    // Broadcast in real-time to ALL connected staff dashboards and customer screens
    broadcast({ type: 'NEW_ORDER', payload: savedOrder });

    res.status(201).json(savedOrder);
  });

  app.patch('/api/orders/:id/status', async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;

    let updatedOrder: Order | null = null;
    try {
      updatedOrder = await updateDbOrderStatus(id, status);
    } catch (err) {
      console.warn('[Cloud SQL] Failed to update order status in PostgreSQL:', err);
    }

    if (!updatedOrder) {
      const existing = state.orders.find((o) => o.id === id);
      if (!existing) {
        res.status(404).json({ error: 'Order not found' });
        return;
      }
      updatedOrder = { ...existing, status, updatedAt: Date.now() };
    }

    state.orders = state.orders.map((o) => (o.id === id ? updatedOrder! : o));
    saveState();

    broadcast({ type: 'UPDATE_ORDER', payload: updatedOrder });
    res.json(updatedOrder);
  });

  // Service Requests (Call Staff / Refills)
  app.get('/api/requests', async (_req: Request, res: Response) => {
    try {
      const sqlRequests = await getDbServiceRequests();
      if (sqlRequests.length > 0) {
        state.serviceRequests = sqlRequests;
        res.json(sqlRequests);
        return;
      }
    } catch (err) {
      console.warn('[Cloud SQL] Using fallback memory state for /api/requests:', err);
    }
    res.json(state.serviceRequests);
  });

  app.post('/api/requests', async (req: Request, res: Response) => {
    const newRequest: ServiceRequest = req.body;
    if (!newRequest || !newRequest.id) {
      res.status(400).json({ error: 'Invalid request payload' });
      return;
    }

    let savedRequest = newRequest;
    try {
      savedRequest = await createDbServiceRequest(newRequest);
    } catch (err) {
      console.warn('[Cloud SQL] Failed to save request to PostgreSQL:', err);
    }

    state.serviceRequests = [
      savedRequest,
      ...state.serviceRequests.filter((r) => r.id !== savedRequest.id),
    ];
    saveState();

    broadcast({ type: 'NEW_SERVICE_REQUEST', payload: savedRequest });
    res.status(201).json(savedRequest);
  });

  app.patch('/api/requests/:id/resolve', async (req: Request, res: Response) => {
    const { id } = req.params;

    let resolved: ServiceRequest | null = null;
    try {
      resolved = await resolveDbServiceRequest(id);
    } catch (err) {
      console.warn('[Cloud SQL] Failed to resolve request in PostgreSQL:', err);
    }

    if (!resolved) {
      const existing = state.serviceRequests.find((r) => r.id === id);
      if (!existing) {
        res.status(404).json({ error: 'Request not found' });
        return;
      }
      resolved = { ...existing, status: 'resolved' };
    }

    state.serviceRequests = state.serviceRequests.map((r) => (r.id === id ? resolved! : r));
    saveState();

    broadcast({ type: 'UPDATE_SERVICE_REQUEST', payload: resolved });
    res.json(resolved);
  });

  // Menu items availability
  app.get('/api/menu', async (_req: Request, res: Response) => {
    try {
      const sqlMenu = await getDbMenuItems();
      if (sqlMenu.length > 0) {
        state.menuItems = sqlMenu;
        res.json(sqlMenu);
        return;
      }
    } catch (err) {
      console.warn('[Cloud SQL] Using fallback memory state for /api/menu:', err);
    }
    res.json(state.menuItems);
  });

  app.patch('/api/menu/:id/toggle', async (req: Request, res: Response) => {
    const { id } = req.params;

    let updatedItem: MenuItem | null = null;
    try {
      updatedItem = await toggleDbMenuItemAvailability(id);
    } catch (err) {
      console.warn('[Cloud SQL] Failed to toggle menu item in PostgreSQL:', err);
    }

    if (!updatedItem) {
      state.menuItems = state.menuItems.map((item) =>
        item.id === id ? { ...item, isAvailable: !item.isAvailable } : item
      );
    } else {
      state.menuItems = state.menuItems.map((item) =>
        item.id === id ? updatedItem! : item
      );
    }

    saveState();
    broadcast({ type: 'MENU_UPDATE', payload: state.menuItems });
    res.json(state.menuItems);
  });

  // Reset demo data
  app.post('/api/reset', async (_req: Request, res: Response) => {
    try {
      await resetCloudSqlToDefaults();
    } catch (err) {
      console.warn('[Cloud SQL] Reset seed error:', err);
    }

    state.orders = INITIAL_ORDERS;
    state.tables = INITIAL_TABLES;
    state.serviceRequests = INITIAL_SERVICE_REQUESTS;
    state.menuItems = INITIAL_MENU_ITEMS;
    saveState();

    broadcast({
      type: 'RESET_ALL',
      payload: {
        orders: state.orders,
        tables: state.tables,
        serviceRequests: state.serviceRequests,
        menuItems: state.menuItems,
      },
    });

    res.json({ success: true, state });
  });

  // Instant health check for container control plane
  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).send('OK');
  });

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Mirchi 360 Mirpurkhas] Full-Stack Server running at http://0.0.0.0:${PORT}`);
  });

  // --- Vite Dev Server Middleware or Static Production Serving ---
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }
}

startServer();
