import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  ChefHat,
  Flame,
  CheckCircle2,
  Clock,
  BellRing,
  DollarSign,
  Utensils,
  Search,
  Filter,
  Check,
  RotateCcw,
  PlusCircle,
  Eye,
  AlertTriangle,
  Sparkles,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';
import { Order, OrderStatus, ServiceRequest } from '../../types/restaurant';
import { formatCurrency, getNextOrderStatus } from '../../utils/orderLogic';

type StaffTab = 'kds' | 'kanban' | 'service' | 'menu';

export const StaffDashboard: React.FC = () => {
  const {
    orders,
    updateOrderStatus,
    serviceRequests,
    resolveServiceRequest,
    menuItems,
    toggleItemAvailability,
    tables,
    resetAllData,
  } = useRestaurant();

  const [activeTab, setActiveTab] = useState<StaffTab>('kds');
  const [filterTable, setFilterTable] = useState<string>('all');
  const [now, setNow] = useState(Date.now());
  const [completedItems, setCompletedItems] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  const activeOrders = orders.filter((o) => o.status !== 'completed' && o.status !== 'cancelled');
  const pendingRequests = serviceRequests.filter((r) => r.status === 'pending');
  const completedTodayCount = orders.filter((o) => o.status === 'completed').length;
  const totalRevenue = orders.reduce((sum, o) => (o.paymentStatus === 'paid' ? sum + o.total : sum), 0);

  const filteredOrders = orders.filter((o) => {
    if (filterTable !== 'all' && o.tableNumber !== filterTable) return false;
    return true;
  });

  const kdsOrders = filteredOrders.filter((o) => o.status === 'new' || o.status === 'preparing' || o.status === 'ready');

  const toggleItemDone = (uniqueId: string) => {
    setCompletedItems((prev) => ({
      ...prev,
      [uniqueId]: !prev[uniqueId],
    }));
  };

  const getElapsedTimeInfo = (createdAt: number) => {
    const diffMinutes = Math.floor((now - createdAt) / (1000 * 60));
    let color = 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    if (diffMinutes >= 15) {
      color = 'bg-rose-500/20 text-rose-300 border-rose-500/40 font-bold animate-pulse shadow-[0_0_10px_rgba(244,63,94,0.3)]';
    } else if (diffMinutes >= 8) {
      color = 'bg-amber-500/15 text-amber-300 border-amber-500/30 font-semibold';
    }
    return { diffMinutes, color };
  };

  return (
    <div className="min-h-screen text-stone-100 pb-16">
      {/* Top Staff Metrics Bar */}
      <div className="bg-stone-950/80 backdrop-blur-xl border-b border-white/10 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold shadow-[0_0_12px_rgba(245,158,11,0.2)]">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif font-bold text-lg text-white">
                  Kitchen Display & Staff Operations
                </h1>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
              </div>
              <p className="text-xs text-stone-400">
                Spatial POS Terminal • Real-Time Kitchen Sync
              </p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-6 text-xs">
            <div className="bg-white/[0.04] px-3.5 py-1.5 rounded-xl border border-white/10 shadow-inner">
              <span className="text-stone-400 block text-[10px] uppercase font-semibold">Active Tickets</span>
              <span className="text-base font-bold text-white">{activeOrders.length}</span>
            </div>

            <div className="bg-white/[0.04] px-3.5 py-1.5 rounded-xl border border-white/10 shadow-inner">
              <span className="text-stone-400 block text-[10px] uppercase font-semibold">Today's Sales</span>
              <span className="text-base font-serif font-bold text-amber-400">{formatCurrency(totalRevenue)}</span>
            </div>

            <div className="bg-white/[0.04] px-3.5 py-1.5 rounded-xl border border-white/10 shadow-inner">
              <span className="text-stone-400 block text-[10px] uppercase font-semibold">Table Calls</span>
              <span className={`text-base font-bold ${pendingRequests.length > 0 ? 'text-rose-400 animate-pulse' : 'text-stone-400'}`}>
                {pendingRequests.length} pending
              </span>
            </div>

            <button
              onClick={resetAllData}
              className="text-stone-400 hover:text-rose-400 text-xs flex items-center gap-1 p-1 transition-colors"
              title="Reset demo data to initial state"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation tabs & Table filter */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          {/* Sub-tabs */}
          <div className="flex items-center gap-1.5 bg-white/[0.03] p-1 rounded-2xl border border-white/10 shadow-inner">
            <button
              onClick={() => setActiveTab('kds')}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all ${
                activeTab === 'kds'
                  ? 'bg-amber-500 text-stone-950 shadow-[0_0_12px_rgba(245,158,11,0.35)] font-bold'
                  : 'text-stone-400 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <ChefHat className="w-4 h-4" />
              <span>Kitchen Display (KDS)</span>
              {kdsOrders.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-stone-950 text-amber-400 font-bold">
                  {kdsOrders.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('kanban')}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all ${
                activeTab === 'kanban'
                  ? 'bg-amber-500 text-stone-950 shadow-[0_0_12px_rgba(245,158,11,0.35)] font-bold'
                  : 'text-stone-400 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Orders Kanban</span>
            </button>

            <button
              onClick={() => setActiveTab('service')}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all relative ${
                activeTab === 'service'
                  ? 'bg-amber-500 text-stone-950 shadow-[0_0_12px_rgba(245,158,11,0.35)] font-bold'
                  : 'text-stone-400 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <BellRing className="w-4 h-4 text-amber-400" />
              <span>Table Calls</span>
              {pendingRequests.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping absolute -top-0.5 -right-0.5" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('menu')}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all ${
                activeTab === 'menu'
                  ? 'bg-amber-500 text-stone-950 shadow-[0_0_12px_rgba(245,158,11,0.35)] font-bold'
                  : 'text-stone-400 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <Utensils className="w-4 h-4" />
              <span>Stock & 86'd Menu</span>
            </button>
          </div>

          {/* Table filter dropdown */}
          <div className="flex items-center gap-2 bg-white/[0.04] px-3.5 py-2 rounded-xl border border-white/10 text-xs shadow-inner">
            <Filter className="w-3.5 h-3.5 text-stone-400" />
            <span className="text-stone-400">Filter Station:</span>
            <select
              value={filterTable}
              onChange={(e) => setFilterTable(e.target.value)}
              className="bg-transparent font-semibold text-white focus:outline-hidden cursor-pointer"
            >
              <option value="all" className="bg-stone-900 text-white">All Tables ({orders.length} orders)</option>
              {tables.map((t) => (
                <option key={t.id} value={t.number} className="bg-stone-900 text-white">
                  Table {t.number} ({t.name})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* TAB 1: KDS */}
        {activeTab === 'kds' && (
          <div>
            {kdsOrders.length === 0 ? (
              <div className="spatial-glass rounded-3xl p-12 text-center max-w-md mx-auto my-8">
                <ChefHat className="w-12 h-12 text-stone-600 mx-auto mb-3" />
                <h3 className="font-serif font-bold text-lg text-white">
                  Kitchen Line is All Clear
                </h3>
                <p className="text-xs text-stone-400 mt-1">
                  No pending kitchen tickets right now. When a customer orders via QR code, new tickets appear here with live sound chime.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {kdsOrders.map((order) => {
                  const { diffMinutes, color: timeColor } = getElapsedTimeInfo(order.createdAt);

                  return (
                    <div
                      key={order.id}
                      className={`spatial-glass rounded-2xl border overflow-hidden flex flex-col justify-between transition-all ${
                        order.status === 'new'
                          ? 'border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.2)]'
                          : order.status === 'ready'
                          ? 'border-emerald-400/80 shadow-[0_0_20px_rgba(16,185,129,0.15)]'
                          : 'border-white/10'
                      }`}
                    >
                      {/* Ticket Header */}
                      <div className="p-4 bg-white/[0.04] border-b border-white/10 flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xl font-serif font-black text-amber-400">
                              Table {order.tableNumber}
                            </span>
                            <span className="text-xs text-stone-400 font-mono">
                              {order.orderNumber}
                            </span>
                          </div>
                          <span className="text-[11px] text-stone-400">
                            {order.customerName || 'Dine-In Guest'}
                          </span>
                        </div>

                        {/* Timer Badge */}
                        <div className={`px-2.5 py-1 rounded-lg text-xs font-mono border flex items-center gap-1 ${timeColor}`}>
                          <Clock className="w-3.5 h-3.5" />
                          <span>{diffMinutes}m elapsed</span>
                        </div>
                      </div>

                      {/* Ticket Items Checklist */}
                      <div className="p-4 space-y-3 flex-1 overflow-y-auto max-h-72">
                        {order.customerNotes && (
                          <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 text-amber-300 rounded-xl text-xs font-semibold flex items-start gap-1.5">
                            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                            <span>Guest Note: "{order.customerNotes}"</span>
                          </div>
                        )}

                        <div className="divide-y divide-white/[0.06]">
                          {order.items.map((cartItem) => {
                            const isDone = completedItems[cartItem.cartItemId] || false;

                            return (
                              <div
                                key={cartItem.cartItemId}
                                onClick={() => toggleItemDone(cartItem.cartItemId)}
                                className={`py-2.5 cursor-pointer select-none group flex items-start gap-2.5 transition-opacity ${
                                  isDone ? 'opacity-30 line-through' : 'opacity-100'
                                }`}
                              >
                                <div
                                  className={`w-5 h-5 rounded border mt-0.5 flex items-center justify-center shrink-0 transition-colors ${
                                    isDone
                                      ? 'bg-emerald-500 border-emerald-400 text-stone-950'
                                      : 'border-stone-600 group-hover:border-amber-400 bg-stone-900'
                                  }`}
                                >
                                  {isDone && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                                </div>

                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm font-bold text-white">
                                      {cartItem.quantity}x {cartItem.menuItem.name}
                                    </span>
                                  </div>

                                  {cartItem.selectedOptions.length > 0 && (
                                    <div className="mt-1 space-y-0.5">
                                      {cartItem.selectedOptions.map((optGroup) => (
                                        <div
                                          key={optGroup.groupId}
                                          className="text-[11px] font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded inline-block mr-1"
                                        >
                                          {optGroup.groupName}: {optGroup.selectedItems.map((s) => s.name).join(', ')}
                                        </div>
                                      ))}
                                    </div>
                                  )}

                                  {cartItem.specialInstructions && (
                                    <p className="text-[11px] font-bold text-rose-400 mt-1">
                                      ⚠️ {cartItem.specialInstructions}
                                    </p>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Ticket Footer Bump Bar */}
                      <div className="p-3 bg-white/[0.02] border-t border-white/10 flex items-center gap-2">
                        {order.status === 'new' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'preparing')}
                            className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                          >
                            <Flame className="w-4 h-4 stroke-[2.5]" />
                            <span>Start Cooking</span>
                          </button>
                        )}

                        {order.status === 'preparing' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'ready')}
                            className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-stone-950 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                          >
                            <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                            <span>Mark Ready to Serve</span>
                          </button>
                        )}

                        {order.status === 'ready' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'completed')}
                            className="flex-1 py-2.5 bg-white/[0.1] hover:bg-white/[0.18] text-white border border-white/15 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                          >
                            <Utensils className="w-4 h-4" />
                            <span>Bump / Served to Table</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: KANBAN */}
        {activeTab === 'kanban' && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {(['new', 'preparing', 'ready', 'completed'] as OrderStatus[]).map((colStatus) => {
              const colOrders = filteredOrders.filter((o) => o.status === colStatus);
              const titles: Record<string, { label: string; countColor: string }> = {
                new: { label: 'New Tickets', countColor: 'bg-amber-500 text-stone-950' },
                preparing: { label: 'Cooking on Station', countColor: 'bg-orange-500 text-stone-950' },
                ready: { label: 'Ready for Service', countColor: 'bg-emerald-500 text-stone-950' },
                completed: { label: 'Served & Closed', countColor: 'bg-stone-700 text-stone-300' },
              };
              const meta = titles[colStatus];

              return (
                <div
                  key={colStatus}
                  className="spatial-glass rounded-2xl p-3.5 flex flex-col h-[75vh]"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3">
                    <span className="font-serif font-bold text-sm text-white">
                      {meta.label}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${meta.countColor}`}>
                      {colOrders.length}
                    </span>
                  </div>

                  <div className="space-y-3 overflow-y-auto flex-1 pr-1">
                    {colOrders.length === 0 ? (
                      <div className="text-center py-8 text-xs text-stone-500">
                        No orders in this column
                      </div>
                    ) : (
                      colOrders.map((ord) => (
                        <div
                          key={ord.id}
                          className="bg-white/[0.04] p-3.5 rounded-xl border border-white/10 space-y-2 hover:border-amber-400/40 transition-colors"
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <span className="font-bold text-sm text-white">
                                Table {ord.tableNumber}
                              </span>
                              <div className="text-[11px] text-stone-400 font-mono">
                                {ord.orderNumber}
                              </div>
                            </div>
                            <span className="font-serif font-bold text-xs text-amber-400">
                              {formatCurrency(ord.total)}
                            </span>
                          </div>

                          <div className="text-xs text-stone-300 space-y-0.5">
                            {ord.items.map((it) => (
                              <div key={it.cartItemId} className="truncate">
                                {it.quantity}x {it.menuItem.name}
                              </div>
                            ))}
                          </div>

                          {colStatus !== 'completed' && (
                            <div className="pt-2 border-t border-white/[0.08] flex justify-end">
                              <button
                                onClick={() => {
                                  const next = getNextOrderStatus(ord.status);
                                  if (next) updateOrderStatus(ord.id, next);
                                }}
                                className="text-xs font-bold text-amber-400 hover:text-amber-300 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 px-2.5 py-1 rounded-lg transition-colors"
                              >
                                Advance →
                              </button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 3: SERVICE CALLS */}
        {activeTab === 'service' && (
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="spatial-glass p-4 sm:p-5 rounded-2xl flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold text-base text-white">
                  Guest Table Service Assistance
                </h3>
                <p className="text-xs text-stone-400">
                  Real-time pings sent by customers tapping "Call Waiter" from their phones
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                {pendingRequests.length} Unresolved Call{pendingRequests.length === 1 ? '' : 's'}
              </span>
            </div>

            {serviceRequests.length === 0 ? (
              <div className="spatial-glass rounded-2xl p-8 text-center text-stone-400 text-xs">
                No active service requests.
              </div>
            ) : (
              <div className="space-y-3">
                {serviceRequests.map((req) => {
                  const isPending = req.status === 'pending';

                  return (
                    <div
                      key={req.id}
                      className={`spatial-glass p-4 rounded-2xl border flex items-center justify-between transition-all ${
                        isPending
                          ? 'border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                          : 'opacity-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                            isPending
                              ? 'bg-amber-500 text-stone-950 animate-bounce'
                              : 'bg-white/[0.06] text-stone-400'
                          }`}
                        >
                          T{req.tableNumber}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-white">
                              Table {req.tableNumber} requested {req.type.toUpperCase()}
                            </span>
                            <span
                              className={`px-2 py-0.2 rounded-full text-[10px] font-bold ${
                                isPending
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              }`}
                            >
                              {req.status}
                            </span>
                          </div>
                          {req.note && (
                            <p className="text-xs text-stone-300 mt-0.5">
                              "{req.note}"
                            </p>
                          )}
                          <span className="text-[10px] text-stone-500">
                            {Math.floor((now - req.createdAt) / 1000 / 60)}m ago
                          </span>
                        </div>
                      </div>

                      {isPending && (
                        <button
                          onClick={() => resolveServiceRequest(req.id)}
                          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-stone-950 rounded-xl text-xs font-bold shadow-[0_0_12px_rgba(16,185,129,0.3)] transition-colors"
                        >
                          Mark Handled
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: 86 MENU */}
        {activeTab === 'menu' && (
          <div className="spatial-glass rounded-2xl overflow-hidden shadow-2xl">
            <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold text-base text-white">
                  Live Menu Stock & Availability (86 Manager)
                </h3>
                <p className="text-xs text-stone-400">
                  Toggle items off if ingredients run out. Changes update customer devices instantly in real-time.
                </p>
              </div>
            </div>

            <div className="divide-y divide-white/[0.06]">
              {menuItems.map((item) => (
                <div
                  key={item.id}
                  className="p-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover brightness-95"
                      onError={(e) => {
                        const target = e.currentTarget;
                        const fallback = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';
                        if (target.src !== fallback) {
                          target.src = fallback;
                        }
                      }}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">
                          {item.name}
                        </span>
                        <span className="text-xs font-serif font-bold text-amber-400">
                          {formatCurrency(item.price)}
                        </span>
                      </div>
                      <span className="text-[11px] text-stone-400 capitalize">
                        {item.category.replace('_', ' ')} · ~{item.prepTimeMinutes}m prep
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleItemAvailability(item.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
                      item.isAvailable
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/25'
                        : 'bg-rose-500/15 text-rose-300 border-rose-500/30 hover:bg-rose-500/25'
                    }`}
                  >
                    {item.isAvailable ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>In Stock (Available)</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>86'd / Sold Out</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
