import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  MenuItem,
  CartItem,
  Order,
  OrderStatus,
  PaymentMethod,
  RestaurantTable,
  ServiceRequest,
  ServiceRequestType,
  SelectedOption,
} from '../types/restaurant';
import {
  INITIAL_MENU_ITEMS,
  INITIAL_TABLES,
  INITIAL_ORDERS,
  INITIAL_SERVICE_REQUESTS,
} from '../data/mockMenu';
import {
  calculateSubtotal,
  calculateTax,
  calculateTip,
  calculateOrderTotal,
  generateOrderNumber,
} from '../utils/orderLogic';
import { playNewOrderChime, playServiceCallChime, playSuccessChime } from '../utils/soundEffects';

interface RestaurantContextType {
  menuItems: MenuItem[];
  tables: RestaurantTable[];
  orders: Order[];
  serviceRequests: ServiceRequest[];
  activeTableNumber: string;
  cart: CartItem[];
  cartSubtotal: number;
  cartItemCount: number;
  soundEnabled: boolean;
  syncStatus: 'connected' | 'reconnecting' | 'offline' | 'connecting';
  lastSyncedAt: number | null;
  activeCustomerOrderId: string | null;
  activeCustomerOrder: Order | null;

  // Actions
  refreshStateFromServer: () => Promise<void>;
  setActiveTableNumber: (tableNum: string) => void;
  addToCart: (
    item: MenuItem,
    quantity: number,
    selectedOptions: SelectedOption[],
    specialInstructions?: string
  ) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  checkoutOrder: (payload: {
    tipPercentage: number;
    splitCount: number;
    paymentMethod: PaymentMethod;
    customerNotes?: string;
    customerName?: string;
  }) => Promise<Order>;
  updateOrderStatus: (orderId: string, newStatus: OrderStatus) => void;
  createServiceRequest: (type: ServiceRequestType, note?: string) => void;
  resolveServiceRequest: (requestId: string) => void;
  toggleItemAvailability: (itemId: string) => void;
  toggleSound: () => void;
  dismissCustomerActiveOrder: () => void;
  setActiveCustomerOrderId: (id: string | null) => void;
  resetAllData: () => void;
}

const RestaurantContext = createContext<RestaurantContextType | null>(null);

const STORAGE_KEYS = {
  ORDERS: 'mirchi360_orders_v2',
  MENU: 'mirchi360_menu_v2',
  TABLES: 'mirchi360_tables_v2',
  REQUESTS: 'mirchi360_requests_v2',
  CART: 'mirchi360_cart_v2',
  TABLE_NUM: 'mirchi360_table_num_v2',
  ACTIVE_ORDER_ID: 'mirchi360_active_order_id_v2',
  SOUND: 'mirchi360_sound_v2',
};

export const RestaurantProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Check URL query param for table (e.g., ?table=2)
  const getInitialTable = (): string => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlTable = params.get('table');
      if (urlTable) return urlTable;
      const saved = localStorage.getItem(STORAGE_KEYS.TABLE_NUM);
      if (saved) return saved;
    }
    return '4'; // Default to table 4
  };

  const [activeTableNumber, setActiveTableNumberState] = useState<string>(getInitialTable);

  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEYS.MENU);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed.map((item: MenuItem) => {
              const fresh = INITIAL_MENU_ITEMS.find((m) => m.id === item.id);
              return fresh ? { ...item, image: fresh.image } : item;
            });
          }
        } catch {
          // fallback
        }
      }
    }
    return INITIAL_MENU_ITEMS;
  });

  const [tables, setTables] = useState<RestaurantTable[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEYS.TABLES);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // fallback
        }
      }
    }
    return INITIAL_TABLES;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // fallback
        }
      }
    }
    return INITIAL_ORDERS;
  });

  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEYS.REQUESTS);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // fallback
        }
      }
    }
    return INITIAL_SERVICE_REQUESTS;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEYS.CART);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // fallback
        }
      }
    }
    return [];
  });

  const [activeCustomerOrderId, setActiveCustomerOrderId] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(STORAGE_KEYS.ACTIVE_ORDER_ID) || null;
    }
    return null;
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEYS.SOUND);
      return saved !== 'false';
    }
    return true;
  });

  const [syncStatus, setSyncStatus] = useState<'connected' | 'reconnecting' | 'offline' | 'connecting'>('connecting');
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);

  // Authoritative server state fetch & merge
  const refreshStateFromServer = useCallback(async () => {
    try {
      const res = await fetch('/api/state', {
        headers: { 'Cache-Control': 'no-cache' },
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.orders)) {
          setOrders((prev) => {
            // Detect if a new incoming order was submitted from another device
            if (prev.length > 0 && soundEnabled) {
              const prevIds = new Set(prev.map((o) => o.id));
              const hasNew = data.orders.some((o: Order) => !prevIds.has(o.id));
              if (hasNew) {
                playNewOrderChime();
              }
            }
            return data.orders;
          });
        }
        if (Array.isArray(data.tables)) {
          setTables(data.tables);
        }
        if (Array.isArray(data.serviceRequests)) {
          setServiceRequests(data.serviceRequests);
        }
        if (Array.isArray(data.menuItems)) {
          setMenuItems(data.menuItems);
        }
        setSyncStatus('connected');
        setLastSyncedAt(Date.now());
      } else {
        setSyncStatus('reconnecting');
      }
    } catch {
      setSyncStatus('offline');
    }
  }, [soundEnabled]);

  // Initial state fetch from server, Continuous Polling & Real-time Server-Sent Events (SSE) stream
  useEffect(() => {
    refreshStateFromServer();

    // 1. Resilient Polling Fallback (every 3 seconds)
    // Ensures updates are NEVER lost even across different browser tabs, networks, or through restrictive proxies
    const pollInterval = setInterval(() => {
      refreshStateFromServer();
    }, 3000);

    // 2. Immediate refetch on window focus or tab activation
    const handleFocus = () => {
      refreshStateFromServer();
    };
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleFocus);

    // 3. Inter-Tab Real-time BroadcastChannel
    let broadcastChannel: BroadcastChannel | null = null;
    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        broadcastChannel = new BroadcastChannel('bistro_realtime_sync');
        broadcastChannel.onmessage = (event) => {
          const { type, payload } = event.data || {};
          if (type === 'NEW_ORDER' && payload) {
            setOrders((prev) => [payload, ...prev.filter((o) => o.id !== payload.id)]);
            setTables((prev) =>
              prev.map((t) => (t.number === payload.tableNumber ? { ...t, status: 'occupied' } : t))
            );
            if (soundEnabled) playNewOrderChime();
          } else if (type === 'REFRESH_NOW') {
            refreshStateFromServer();
          }
        };
      }
    } catch {
      // ignore
    }

    // 4. Server-Sent Events (SSE) stream for sub-second updates
    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource('/api/events');

      eventSource.onopen = () => {
        setSyncStatus('connected');
        setLastSyncedAt(Date.now());
      };

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const { type, payload } = data || {};
          setLastSyncedAt(Date.now());
          setSyncStatus('connected');

          if (type === 'NEW_ORDER' && payload) {
            setOrders((prev) => [payload, ...prev.filter((o) => o.id !== payload.id)]);
            setTables((prev) =>
              prev.map((t) => (t.number === payload.tableNumber ? { ...t, status: 'occupied' } : t))
            );
            if (soundEnabled) playNewOrderChime();
          } else if (type === 'UPDATE_ORDER' && payload) {
            setOrders((prev) =>
              prev.map((o) => (o.id === payload.id ? { ...o, ...payload } : o))
            );
          } else if (type === 'NEW_SERVICE_REQUEST' && payload) {
            setServiceRequests((prev) => [payload, ...prev.filter((r) => r.id !== payload.id)]);
            if (soundEnabled) playServiceCallChime();
          } else if (type === 'UPDATE_SERVICE_REQUEST' && payload) {
            setServiceRequests((prev) =>
              prev.map((r) => (r.id === payload.id ? { ...r, ...payload } : r))
            );
          } else if (type === 'MENU_UPDATE' && Array.isArray(payload)) {
            setMenuItems(payload);
          } else if (type === 'RESET_ALL' && payload) {
            setOrders(payload.orders || []);
            setTables(payload.tables || []);
            setServiceRequests(payload.serviceRequests || []);
            setMenuItems(payload.menuItems || []);
          }
        } catch {
          // ignore keepalive
        }
      };

      eventSource.onerror = () => {
        setSyncStatus('reconnecting');
      };
    } catch {
      setSyncStatus('offline');
    }

    return () => {
      clearInterval(pollInterval);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleFocus);
      broadcastChannel?.close();
      eventSource?.close();
    };
  }, [refreshStateFromServer, soundEnabled]);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(menuItems));
  }, [menuItems]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TABLES, JSON.stringify(tables));
  }, [tables]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(serviceRequests));
  }, [serviceRequests]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (activeCustomerOrderId) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_ORDER_ID, activeCustomerOrderId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_ORDER_ID);
    }
  }, [activeCustomerOrderId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TABLE_NUM, activeTableNumber);
  }, [activeTableNumber]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SOUND, String(soundEnabled));
  }, [soundEnabled]);

  const setActiveTableNumber = useCallback((tableNum: string) => {
    setActiveTableNumberState(tableNum);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  const addToCart = useCallback(
    (
      item: MenuItem,
      quantity: number,
      selectedOptions: SelectedOption[],
      specialInstructions?: string
    ) => {
      setCart((prevCart) => {
        // Calculate options extra cost
        const optionsExtra = selectedOptions.reduce((acc, group) => {
          return acc + group.selectedItems.reduce((grpAcc, opt) => grpAcc + opt.price, 0);
        }, 0);
        const itemTotal = Number(((item.price + optionsExtra) * quantity).toFixed(2));

        const newItem: CartItem = {
          cartItemId: `cart-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          menuItem: item,
          quantity,
          selectedOptions,
          specialInstructions: specialInstructions?.trim() || undefined,
          itemTotal,
        };

        return [...prevCart, newItem];
      });
    },
    []
  );

  const updateCartQuantity = useCallback((cartItemId: string, quantity: number) => {
    setCart((prevCart) => {
      if (quantity <= 0) {
        return prevCart.filter((item) => item.cartItemId !== cartItemId);
      }
      return prevCart.map((item) => {
        if (item.cartItemId === cartItemId) {
          const optionsExtra = item.selectedOptions.reduce((acc, group) => {
            return acc + group.selectedItems.reduce((grpAcc, opt) => grpAcc + opt.price, 0);
          }, 0);
          const itemTotal = Number(((item.menuItem.price + optionsExtra) * quantity).toFixed(2));
          return { ...item, quantity, itemTotal };
        }
        return item;
      });
    });
  }, []);

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.cartItemId !== cartItemId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartSubtotal = calculateSubtotal(cart);
  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const checkoutOrder = useCallback(
    async (payload: {
      tipPercentage: number;
      splitCount: number;
      paymentMethod: PaymentMethod;
      customerNotes?: string;
      customerName?: string;
    }): Promise<Order> => {
      const subtotal = calculateSubtotal(cart);
      const tax = calculateTax(subtotal);
      const tip = calculateTip(subtotal, payload.tipPercentage);
      const total = calculateOrderTotal(subtotal, tax, tip);

      // Estimate cook time based on max prep item + queue
      const maxItemPrep = cart.reduce(
        (max, item) => Math.max(max, item.menuItem.prepTimeMinutes || 12),
        10
      );
      const estimatedMinutes = maxItemPrep + 5;

      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        orderNumber: generateOrderNumber(),
        tableNumber: activeTableNumber,
        customerName: payload.customerName?.trim() || `Guest at Table ${activeTableNumber}`,
        items: [...cart],
        subtotal,
        tax,
        tip,
        tipPercentage: payload.tipPercentage,
        discount: 0,
        total,
        splitCount: payload.splitCount || 1,
        paymentMethod: payload.paymentMethod,
        paymentStatus: 'paid',
        transactionId: `tx_live_${Math.random().toString(36).substring(2, 10)}`,
        status: 'new',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        estimatedMinutes,
        customerNotes: payload.customerNotes?.trim() || undefined,
      };

      setOrders((prev) => [newOrder, ...prev]);
      setActiveCustomerOrderId(newOrder.id);
      setCart([]);

      // Update table status to occupied
      setTables((prev) =>
        prev.map((t) => (t.number === activeTableNumber ? { ...t, status: 'occupied' } : t))
      );

      // 1. Post order to server so it is saved to DB and broadcast to all connected devices in real time
      try {
        const response = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newOrder),
        });
        if (response.ok) {
          refreshStateFromServer();
        } else {
          console.warn('[Order Sync] Server rejected order with status', response.status);
        }
      } catch (err) {
        console.warn('Could not post order to server, stored locally', err);
      }

      // 2. Notify other open tabs/windows
      try {
        if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
          const bc = new BroadcastChannel('bistro_realtime_sync');
          bc.postMessage({ type: 'NEW_ORDER', payload: newOrder });
          bc.close();
        }
      } catch {
        // ignore
      }

      if (soundEnabled) {
        playSuccessChime();
        setTimeout(() => {
          playNewOrderChime();
        }, 400);
      }

      return newOrder;
    },
    [cart, activeTableNumber, soundEnabled, refreshStateFromServer]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, newStatus: OrderStatus) => {
      setOrders((prev) =>
        prev.map((ord) => {
          if (ord.id === orderId) {
            return { ...ord, status: newStatus, updatedAt: Date.now() };
          }
          return ord;
        })
      );

      // Sync status change to server
      fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      }).catch((err) => console.warn('Could not update order status on server', err));
    },
    []
  );

  const createServiceRequest = useCallback(
    (type: ServiceRequestType, note?: string) => {
      const newReq: ServiceRequest = {
        id: `req-${Date.now()}`,
        tableNumber: activeTableNumber,
        type,
        status: 'pending',
        note: note?.trim() || undefined,
        createdAt: Date.now(),
      };

      setServiceRequests((prev) => [newReq, ...prev]);

      // Sync service request to server
      fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReq),
      }).catch((err) => console.warn('Could not post service request to server', err));

      if (soundEnabled) {
        playServiceCallChime();
      }
    },
    [activeTableNumber, soundEnabled]
  );

  const resolveServiceRequest = useCallback(
    (requestId: string) => {
      setServiceRequests((prev) =>
        prev.map((req) => {
          if (req.id === requestId) {
            return { ...req, status: 'resolved' };
          }
          return req;
        })
      );

      // Sync resolve to server
      fetch(`/api/requests/${requestId}/resolve`, {
        method: 'PATCH',
      }).catch((err) => console.warn('Could not resolve service request on server', err));
    },
    []
  );

  const toggleItemAvailability = useCallback(
    (itemId: string) => {
      setMenuItems((prev) => {
        return prev.map((item) =>
          item.id === itemId ? { ...item, isAvailable: !item.isAvailable } : item
        );
      });

      // Sync toggle to server
      fetch(`/api/menu/${itemId}/toggle`, {
        method: 'PATCH',
      }).catch((err) => console.warn('Could not toggle item availability on server', err));
    },
    []
  );

  const dismissCustomerActiveOrder = useCallback(() => {
    setActiveCustomerOrderId(null);
  }, []);

  const activeCustomerOrder = orders.find((o) => o.id === activeCustomerOrderId) || null;

  const resetAllData = useCallback(async () => {
    try {
      await fetch('/api/reset', { method: 'POST' });
    } catch {
      // ignore
    }
    setMenuItems(INITIAL_MENU_ITEMS);
    setTables(INITIAL_TABLES);
    setOrders(INITIAL_ORDERS);
    setServiceRequests(INITIAL_SERVICE_REQUESTS);
    setCart([]);
    setActiveCustomerOrderId(null);
    localStorage.clear();
  }, []);

  return (
    <RestaurantContext.Provider
      value={{
        menuItems,
        tables,
        orders,
        serviceRequests,
        activeTableNumber,
        cart,
        cartSubtotal,
        cartItemCount,
        soundEnabled,
        syncStatus,
        lastSyncedAt,
        activeCustomerOrderId,
        activeCustomerOrder,
        refreshStateFromServer,
        setActiveTableNumber,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        checkoutOrder,
        updateOrderStatus,
        createServiceRequest,
        resolveServiceRequest,
        toggleItemAvailability,
        toggleSound,
        dismissCustomerActiveOrder,
        setActiveCustomerOrderId,
        resetAllData,
      }}
    >
      {children}
    </RestaurantContext.Provider>
  );
};

export const useRestaurant = () => {
  const context = useContext(RestaurantContext);
  if (!context) {
    throw new Error('useRestaurant must be used within a RestaurantProvider');
  }
  return context;
};
