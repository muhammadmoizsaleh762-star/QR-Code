import React, { useState, useRef, useEffect } from 'react';
import {
  UtensilsCrossed,
  LayoutDashboard,
  QrCode,
  ShoppingBag,
  Volume2,
  VolumeX,
  BellRing,
  Clock,
  Sparkles,
  MapPin,
  ChevronDown,
  Lock,
  LogOut,
  ShieldCheck,
  Camera,
  RefreshCw,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';

export type ActiveView = 'customer' | 'staff' | 'qr';

interface NavbarProps {
  currentView: ActiveView;
  isAdmin: boolean;
  onViewChange: (view: ActiveView) => void;
  onOpenCart: () => void;
  onOpenServiceModal: () => void;
  onOpenTrackerModal: () => void;
  onOpenStaffAuth: () => void;
  onLogoutStaff: () => void;
  onOpenScanner: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  isAdmin,
  onViewChange,
  onOpenCart,
  onOpenServiceModal,
  onOpenTrackerModal,
  onOpenStaffAuth,
  onLogoutStaff,
  onOpenScanner,
}) => {
  const {
    activeTableNumber,
    setActiveTableNumber,
    tables,
    cartItemCount,
    soundEnabled,
    toggleSound,
    orders,
    serviceRequests,
    activeCustomerOrder,
    syncStatus,
    refreshStateFromServer,
  } = useRestaurant();

  const [tableMenuOpen, setTableMenuOpen] = useState(false);
  const tableMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (tableMenuRef.current && !tableMenuRef.current.contains(event.target as Node)) {
        setTableMenuOpen(false);
      }
    };
    if (tableMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [tableMenuOpen]);

  const pendingRequestsCount = serviceRequests.filter((r) => r.status === 'pending').length;
  const activeOrdersCount = orders.filter(
    (o) => o.status === 'new' || o.status === 'preparing' || o.status === 'ready'
  ).length;

  return (
    <header className="sticky top-0 z-40 bg-stone-950/70 backdrop-blur-2xl border-b border-white/10 shadow-[0_4px_24px_rgba(0,0,0,0.5)] transition-all w-full">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2">
          {/* Logo & Brand */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
            <button
              onClick={() => onViewChange('customer')}
              className="flex items-center gap-2.5 text-left group focus:outline-hidden"
              aria-label="Mirchi 360 Mirpurkhas Home"
            >
              <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-linear-to-br from-amber-500 to-amber-700 flex items-center justify-center text-stone-950 shadow-[0_0_15px_rgba(245,158,11,0.3)] shrink-0 border border-amber-300/30 group-hover:scale-105 transition-transform">
                <UtensilsCrossed className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-serif font-bold text-base sm:text-lg tracking-tight text-white truncate">
                    Mirchi 360
                  </span>
                  {isAdmin && (
                    <span className="hidden sm:inline-flex items-center px-1.5 py-0.2 rounded-md text-[9px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                      ADMIN
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-stone-400 font-medium hidden sm:block truncate">
                  {isAdmin ? 'Mirpurkhas Staff Console' : 'Mirpurkhas • Desi & Charcoal BBQ'}
                </p>
              </div>
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => refreshStateFromServer()}
                title={`Database Sync: ${syncStatus}. Click to refresh.`}
                aria-label="Refresh kitchen orders"
                className="hidden md:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20 transition-colors"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    syncStatus === 'connected'
                      ? 'bg-emerald-400 animate-pulse shadow-[0_0_6px_#34d399]'
                      : 'bg-amber-400 animate-ping'
                  }`}
                />
                <span>{syncStatus === 'connected' ? 'Live Synced' : 'Syncing...'}</span>
                <RefreshCw className="w-2.5 h-2.5 text-stone-400 hover:text-white" />
              </button>
            )}
          </div>

          {/* Center Navigation Switcher: ONLY VISIBLE TO AUTHENTICATED STAFF/ADMIN */}
          {isAdmin ? (
            <nav className="flex items-center bg-white/[0.04] p-1 rounded-xl border border-white/10 text-xs font-semibold shrink-0 shadow-inner">
              <button
                onClick={() => onViewChange('customer')}
                className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  currentView === 'customer'
                    ? 'bg-amber-500 text-stone-950 shadow-[0_0_12px_rgba(245,158,11,0.4)] font-bold'
                    : 'text-stone-300 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <UtensilsCrossed className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Customer Menu</span>
                <span className="sm:hidden">Menu</span>
              </button>

              <button
                onClick={() => onViewChange('staff')}
                className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg transition-all flex items-center gap-1.5 relative ${
                  currentView === 'staff'
                    ? 'bg-amber-500 text-stone-950 shadow-[0_0_12px_rgba(245,158,11,0.4)] font-bold'
                    : 'text-stone-300 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Staff KDS</span>
                <span className="sm:hidden">KDS</span>
                {activeOrdersCount > 0 && (
                  <span className="inline-flex items-center justify-center px-1.5 py-0.2 text-[9px] font-bold rounded-full bg-rose-500 text-white">
                    {activeOrdersCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => onViewChange('qr')}
                className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  currentView === 'qr'
                    ? 'bg-amber-500 text-stone-950 shadow-[0_0_12px_rgba(245,158,11,0.4)] font-bold'
                    : 'text-stone-300 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <QrCode className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Table QR</span>
                <span className="sm:hidden">QR</span>
              </button>
            </nav>
          ) : (
            // Customer Header: clean center spatial tag
            <div className="hidden md:flex items-center gap-2">
              <span className="px-3.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 flex items-center gap-2 shadow-[0_0_12px_rgba(16,185,129,0.15)]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_#34d399]" />
                <span>Live Kitchen Online • Instant Dine-In</span>
              </span>
            </div>
          )}

          {/* Right Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Scan Table QR Button */}
            <button
              onClick={onOpenScanner}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 active:bg-amber-500/30 border border-amber-500/30 text-amber-300 rounded-full text-xs font-semibold transition-all shadow-[0_0_12px_rgba(245,158,11,0.15)] group"
              title="Scan Table QR Code with Camera"
              aria-label="Scan Table QR"
            >
              <Camera className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
              <span className="hidden sm:inline">Scan QR</span>
            </button>

            {/* Table Station Selector */}
            <div className="relative" ref={tableMenuRef}>
              <button
                onClick={() => setTableMenuOpen((prev) => !prev)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 active:bg-amber-500/25 border border-amber-500/30 hover:border-amber-400/50 rounded-full text-xs transition-all shrink-0 shadow-[0_0_12px_rgba(245,158,11,0.15)] group"
                title="Select Table / Dining Station"
                aria-label="Table Station Selector"
                aria-expanded={tableMenuOpen}
              >
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 group-hover:scale-110 transition-transform" />
                <span className="whitespace-nowrap font-sans font-semibold text-amber-300 tracking-tight">
                  Table {activeTableNumber}
                </span>
                <ChevronDown
                  className={`w-3 h-3 shrink-0 transition-transform duration-200 ${
                    tableMenuOpen ? 'rotate-180 text-amber-400' : 'text-stone-400'
                  }`}
                />
              </button>

              {tableMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 sm:w-64 spatial-glass rounded-2xl shadow-2xl py-1.5 z-50 border border-white/15 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-1.5 border-b border-white/10 flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                      Select Dining Station
                    </p>
                    <span className="text-[10px] text-stone-400">
                      Table {activeTableNumber}
                    </span>
                  </div>
                  <div className="max-h-60 overflow-y-auto py-1 overscroll-contain">
                    {tables.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => {
                          setActiveTableNumber(t.number);
                          setTableMenuOpen(false);
                        }}
                        className={`w-full text-left px-3.5 py-2.5 text-xs flex items-center justify-between hover:bg-white/[0.08] transition-colors ${
                          t.number === activeTableNumber
                            ? 'bg-amber-500/20 font-bold text-amber-300'
                            : 'text-stone-300'
                        }`}
                      >
                        <div className="truncate pr-2">
                          <div className="font-semibold truncate text-white">{t.name}</div>
                          <div className="text-[10px] text-stone-400">
                            {t.location} · {t.capacity} Guests
                          </div>
                        </div>
                        {t.number === activeTableNumber ? (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-500 text-stone-950 shrink-0">
                            Active
                          </span>
                        ) : (
                          <span className="text-[10px] text-stone-500 capitalize shrink-0">
                            {t.status}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sound Toggle (Tablet/Desktop) */}
            <button
              onClick={toggleSound}
              className="hidden sm:flex p-2 text-stone-400 hover:text-white rounded-xl hover:bg-white/[0.06] transition-colors border border-transparent hover:border-white/10"
              title={soundEnabled ? 'Sound Enabled' : 'Muted'}
              aria-label={soundEnabled ? 'Kitchen Sound Enabled' : 'Muted'}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-amber-400" />
              ) : (
                <VolumeX className="w-4 h-4 text-stone-500" />
              )}
            </button>

            {/* Customer Mode: Service Button & Tracker */}
            {currentView === 'customer' && (
              <>
                <button
                  onClick={onOpenServiceModal}
                  className="p-1.5 sm:px-2.5 sm:py-1.5 bg-white/[0.05] hover:bg-white/[0.1] text-stone-200 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                  title="Call Staff / Water Refill"
                  aria-label="Call Staff"
                >
                  <BellRing className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden md:inline">Call Staff</span>
                </button>

                {activeCustomerOrder && (
                  <button
                    onClick={onOpenTrackerModal}
                    className="p-1.5 sm:px-2.5 sm:py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-xl text-xs font-bold shadow-[0_0_15px_rgba(245,158,11,0.4)] transition-all animate-pulse flex items-center gap-1.5"
                    title="Live Order Tracking"
                    aria-label="Track Active Order"
                  >
                    <Clock className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span className="hidden md:inline">Track Order</span>
                  </button>
                )}

                {/* Cart Button */}
                <button
                  onClick={onOpenCart}
                  className="relative p-2 sm:px-3 sm:py-2 bg-linear-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold rounded-xl shadow-[0_0_18px_rgba(245,158,11,0.35)] transition-transform active:scale-95 flex items-center gap-1.5 shrink-0"
                  aria-label="View Order Cart"
                >
                  <ShoppingBag className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span className="hidden sm:inline text-xs">Order</span>
                  {cartItemCount > 0 && (
                    <span className="inline-flex items-center justify-center px-1.5 py-0.2 text-[10px] font-black rounded-full bg-stone-950 text-amber-400 min-w-[16px] shadow-sm">
                      {cartItemCount}
                    </span>
                  )}
                </button>
              </>
            )}

            {/* Staff Mode: Pending Requests Badge */}
            {currentView === 'staff' && pendingRequestsCount > 0 && (
              <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 bg-rose-500/20 border border-rose-500/40 text-rose-300 rounded-xl text-xs font-bold animate-bounce shadow-[0_0_10px_rgba(244,63,94,0.3)]">
                <BellRing className="w-3 h-3 text-rose-400" />
                <span>{pendingRequestsCount}</span>
              </div>
            )}

            {/* Admin Lock / Staff Entry button */}
            {isAdmin ? (
              <button
                onClick={onLogoutStaff}
                className="p-1.5 sm:px-2.5 sm:py-1.5 text-stone-400 hover:text-rose-400 rounded-xl hover:bg-rose-500/10 text-xs font-medium flex items-center gap-1 transition-colors border border-transparent hover:border-rose-500/20"
                title="Lock / Sign out of Staff Portal"
                aria-label="Lock Staff Portal"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Lock</span>
              </button>
            ) : (
              <button
                onClick={onOpenStaffAuth}
                className="p-1.5 sm:p-2 text-stone-500 hover:text-amber-400 rounded-xl hover:bg-white/[0.05] transition-colors border border-transparent hover:border-white/10"
                title="Staff / Admin Terminal Access"
                aria-label="Staff Terminal Access"
              >
                <Lock className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
