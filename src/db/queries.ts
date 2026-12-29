import { eq, desc } from 'drizzle-orm';
import { db } from './index.ts';
import { menuItems, tables, orders, serviceRequests } from './schema.ts';
import { MenuItem, RestaurantTable, Order, ServiceRequest } from '../types/restaurant.ts';
import {
  INITIAL_MENU_ITEMS,
  INITIAL_TABLES,
  INITIAL_ORDERS,
  INITIAL_SERVICE_REQUESTS,
} from '../data/mockMenu.ts';

// --- Menu Items ---
export async function getDbMenuItems(): Promise<MenuItem[]> {
  try {
    const rows = await db.select().from(menuItems);
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      price: Number(r.price),
      category: r.category as MenuItem['category'],
      image: r.image,
      dietary: (r.dietary as MenuItem['dietary']) || [],
      calories: r.calories || undefined,
      prepTimeMinutes: r.prepTimeMinutes || 12,
      isAvailable: r.isAvailable,
      optionGroups: (r.optionGroups as MenuItem['optionGroups']) || undefined,
    }));
  } catch (error) {
    console.error('Failed to fetch menu items from SQL:', error);
    throw new Error('Database query failed for menu items.', { cause: error });
  }
}

export async function toggleDbMenuItemAvailability(id: string): Promise<MenuItem | null> {
  try {
    const existing = await db.select().from(menuItems).where(eq(menuItems.id, id));
    if (!existing.length) return null;

    const updated = await db
      .update(menuItems)
      .set({ isAvailable: !existing[0].isAvailable })
      .where(eq(menuItems.id, id))
      .returning();

    const r = updated[0];
    return {
      id: r.id,
      name: r.name,
      description: r.description,
      price: Number(r.price),
      category: r.category as MenuItem['category'],
      image: r.image,
      dietary: (r.dietary as MenuItem['dietary']) || [],
      calories: r.calories || undefined,
      prepTimeMinutes: r.prepTimeMinutes || 12,
      isAvailable: r.isAvailable,
      optionGroups: (r.optionGroups as MenuItem['optionGroups']) || undefined,
    };
  } catch (error) {
    console.error('Failed to toggle menu item in SQL:', error);
    throw new Error('Database operation failed for toggling menu item.', { cause: error });
  }
}

// --- Tables ---
export async function getDbTables(): Promise<RestaurantTable[]> {
  try {
    const rows = await db.select().from(tables);
    return rows.map((r) => ({
      id: r.id,
      number: r.number,
      name: r.name,
      capacity: r.capacity,
      location: r.location,
      status: r.status as RestaurantTable['status'],
    }));
  } catch (error) {
    console.error('Failed to fetch tables from SQL:', error);
    throw new Error('Database query failed for tables.', { cause: error });
  }
}

export async function updateDbTableStatus(
  tableNumber: string,
  status: RestaurantTable['status']
): Promise<void> {
  try {
    await db
      .update(tables)
      .set({ status })
      .where(eq(tables.number, tableNumber));
  } catch (error) {
    console.error('Failed to update table status in SQL:', error);
    throw new Error('Database operation failed for updating table.', { cause: error });
  }
}

// --- Orders ---
export async function getDbOrders(): Promise<Order[]> {
  try {
    const rows = await db.select().from(orders).orderBy(desc(orders.createdAt));
    return rows.map((r) => ({
      id: r.id,
      orderNumber: r.orderNumber,
      tableNumber: r.tableNumber,
      customerName: r.customerName,
      items: (r.items as Order['items']) || [],
      subtotal: Number(r.subtotal),
      tax: Number(r.tax),
      tip: Number(r.tip),
      tipPercentage: r.tipPercentage || 0,
      discount: Number(r.discount) || 0,
      total: Number(r.total),
      splitCount: r.splitCount || 1,
      paymentMethod: r.paymentMethod as Order['paymentMethod'],
      paymentStatus: r.paymentStatus as Order['paymentStatus'],
      transactionId: r.transactionId || undefined,
      status: r.status as Order['status'],
      customerNotes: r.customerNotes || undefined,
      estimatedMinutes: r.estimatedMinutes || 15,
      createdAt: r.createdAt ? new Date(r.createdAt).getTime() : Date.now(),
      updatedAt: r.updatedAt ? new Date(r.updatedAt).getTime() : Date.now(),
    }));
  } catch (error) {
    console.error('Failed to fetch orders from SQL:', error);
    throw new Error('Database query failed for orders.', { cause: error });
  }
}

export async function createDbOrder(order: Order): Promise<Order> {
  try {
    const subtotal = Number(order.subtotal || 0).toFixed(2);
    const tax = Number(order.tax || 0).toFixed(2);
    const tip = Number(order.tip || 0).toFixed(2);
    const discount = Number(order.discount || 0).toFixed(2);
    const total = Number(order.total || 0).toFixed(2);
    const createdAt = order.createdAt ? new Date(order.createdAt) : new Date();
    const updatedAt = order.updatedAt ? new Date(order.updatedAt) : new Date();

    await db.insert(orders).values({
      id: order.id,
      orderNumber: order.orderNumber,
      tableNumber: String(order.tableNumber),
      customerName: order.customerName || 'Guest',
      items: order.items || [],
      subtotal,
      tax,
      tip,
      tipPercentage: order.tipPercentage ?? 0,
      discount,
      total,
      splitCount: order.splitCount ?? 1,
      paymentMethod: order.paymentMethod || 'card',
      paymentStatus: order.paymentStatus || 'paid',
      transactionId: order.transactionId || null,
      status: order.status || 'new',
      customerNotes: order.customerNotes || null,
      estimatedMinutes: order.estimatedMinutes || 15,
      createdAt,
      updatedAt,
    });

    // Mark table as occupied (best-effort, don't abort order if table status update fails)
    try {
      await updateDbTableStatus(order.tableNumber, 'occupied');
    } catch (tableErr) {
      console.warn('[Cloud SQL] Table status occupancy notice:', tableErr);
    }

    return order;
  } catch (error) {
    console.error('Failed to insert order into SQL:', error);
    throw new Error('Database operation failed for creating order.', { cause: error });
  }
}

export async function updateDbOrderStatus(orderId: string, status: Order['status']): Promise<Order | null> {
  try {
    const updated = await db
      .update(orders)
      .set({
        status,
        updatedAt: new Date(),
      })
      .where(eq(orders.id, orderId))
      .returning();

    if (!updated.length) return null;
    const r = updated[0];
    return {
      id: r.id,
      orderNumber: r.orderNumber,
      tableNumber: r.tableNumber,
      customerName: r.customerName,
      items: (r.items as Order['items']) || [],
      subtotal: Number(r.subtotal),
      tax: Number(r.tax),
      tip: Number(r.tip),
      tipPercentage: r.tipPercentage || 0,
      discount: Number(r.discount) || 0,
      total: Number(r.total),
      splitCount: r.splitCount || 1,
      paymentMethod: r.paymentMethod as Order['paymentMethod'],
      paymentStatus: r.paymentStatus as Order['paymentStatus'],
      transactionId: r.transactionId || undefined,
      status: r.status as Order['status'],
      customerNotes: r.customerNotes || undefined,
      estimatedMinutes: r.estimatedMinutes || 15,
      createdAt: r.createdAt ? new Date(r.createdAt).getTime() : Date.now(),
      updatedAt: r.updatedAt ? new Date(r.updatedAt).getTime() : Date.now(),
    };
  } catch (error) {
    console.error('Failed to update order status in SQL:', error);
    throw new Error('Database operation failed for updating order status.', { cause: error });
  }
}

// --- Service Requests ---
export async function getDbServiceRequests(): Promise<ServiceRequest[]> {
  try {
    const rows = await db.select().from(serviceRequests).orderBy(desc(serviceRequests.createdAt));
    return rows.map((r) => ({
      id: r.id,
      tableNumber: r.tableNumber,
      type: r.type as ServiceRequest['type'],
      status: r.status as ServiceRequest['status'],
      note: r.note || undefined,
      createdAt: r.createdAt ? new Date(r.createdAt).getTime() : Date.now(),
    }));
  } catch (error) {
    console.error('Failed to fetch service requests from SQL:', error);
    throw new Error('Database query failed for service requests.', { cause: error });
  }
}

export async function createDbServiceRequest(req: ServiceRequest): Promise<ServiceRequest> {
  try {
    await db.insert(serviceRequests).values({
      id: req.id,
      tableNumber: req.tableNumber,
      type: req.type,
      status: req.status,
      note: req.note || null,
      createdAt: new Date(req.createdAt),
    });
    return req;
  } catch (error) {
    console.error('Failed to create service request in SQL:', error);
    throw new Error('Database operation failed for creating service request.', { cause: error });
  }
}

export async function resolveDbServiceRequest(requestId: string): Promise<ServiceRequest | null> {
  try {
    const updated = await db
      .update(serviceRequests)
      .set({ status: 'resolved' })
      .where(eq(serviceRequests.id, requestId))
      .returning();

    if (!updated.length) return null;
    const r = updated[0];
    return {
      id: r.id,
      tableNumber: r.tableNumber,
      type: r.type as ServiceRequest['type'],
      status: r.status as ServiceRequest['status'],
      note: r.note || undefined,
      createdAt: r.createdAt ? new Date(r.createdAt).getTime() : Date.now(),
    };
  } catch (error) {
    console.error('Failed to resolve service request in SQL:', error);
    throw new Error('Database operation failed for resolving service request.', { cause: error });
  }
}

// --- Initial Seed & Reset Helpers ---
export async function seedCloudSqlIfEmpty(): Promise<void> {
  try {
    const existingMenu = await db.select().from(menuItems);
    const hasLegacyBistroMenu = existingMenu.some((m) => !m.id.startsWith('mir-'));
    if (existingMenu.length === 0 || hasLegacyBistroMenu) {
      if (hasLegacyBistroMenu) {
        console.log('[Cloud SQL] Migrating legacy menu to Mirchi 360 Mirpurkhas...');
        await db.delete(menuItems);
      } else {
        console.log('[Cloud SQL] Seeding Mirchi 360 Mirpurkhas menu items...');
      }
      for (const item of INITIAL_MENU_ITEMS) {
        await db.insert(menuItems).values({
          id: item.id,
          name: item.name,
          description: item.description,
          price: item.price.toString(),
          category: item.category,
          image: item.image,
          dietary: item.dietary || [],
          calories: item.calories || null,
          prepTimeMinutes: item.prepTimeMinutes || 12,
          isAvailable: item.isAvailable,
          optionGroups: item.optionGroups || [],
        });
      }
    }

    const existingTables = await db.select().from(tables);
    const hasLegacyTables = existingTables.some((t) => t.name.includes('Window Bistro') || t.location.includes('Bistro') || t.number.startsWith('Bar'));
    if (existingTables.length === 0 || hasLegacyTables) {
      if (hasLegacyTables) {
        await db.delete(tables);
      }
      console.log('[Cloud SQL] Seeding Mirchi 360 Mirpurkhas tables...');
      for (const tbl of INITIAL_TABLES) {
        await db.insert(tables).values({
          id: tbl.id,
          number: tbl.number,
          name: tbl.name,
          capacity: tbl.capacity,
          location: tbl.location,
          status: tbl.status,
        });
      }
    }

    const existingOrders = await db.select().from(orders);
    if (existingOrders.length === 0) {
      console.log('[Cloud SQL] Seeding initial Mirchi 360 orders...');
      for (const ord of INITIAL_ORDERS) {
        await createDbOrder(ord);
      }
    }

    const existingRequests = await db.select().from(serviceRequests);
    if (existingRequests.length === 0) {
      console.log('[Cloud SQL] Seeding initial Mirchi 360 service requests...');
      for (const req of INITIAL_SERVICE_REQUESTS) {
        await createDbServiceRequest(req);
      }
    }
  } catch (error) {
    console.warn('[Cloud SQL] Seed check error (lazy init):', error);
  }
}

export async function resetCloudSqlToDefaults(): Promise<void> {
  try {
    await db.delete(serviceRequests);
    await db.delete(orders);
    await db.delete(tables);
    await db.delete(menuItems);
    await seedCloudSqlIfEmpty();
  } catch (error) {
    console.warn('[Cloud SQL] Reset to defaults error:', error);
  }
}
