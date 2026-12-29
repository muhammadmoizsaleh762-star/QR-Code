import React, { useState, useEffect } from 'react';
import { RestaurantProvider, useRestaurant } from './context/RestaurantContext';
import { Navbar, ActiveView } from './components/Navbar';
import { MenuHero } from './components/Customer/MenuHero';
import { CategoryBar } from './components/Customer/CategoryBar';
import { MenuItemCard } from './components/Customer/MenuItemCard';
import { ItemDetailModal } from './components/Customer/ItemDetailModal';
import { CartDrawer } from './components/Customer/CartDrawer';
import { PaymentGatewayModal } from './components/Customer/PaymentGatewayModal';
import { LiveOrderTrackerModal } from './components/Customer/LiveOrderTrackerModal';
import { ServiceCallModal } from './components/Customer/ServiceCallModal';
import { StaffDashboard } from './components/Staff/StaffDashboard';
import { QRCodeStandManager } from './components/QR/QRCodeStandManager';
import { QRScannerModal } from './components/QR/QRScannerModal';
import { StaffAuthModal } from './components/Admin/StaffAuthModal';
import { MenuItem, Order } from './types/restaurant';
import { filterMenuItems } from './utils/orderLogic';
import { Clock, ChefHat, Sparkles, AlertCircle, ShoppingBag, Lock, ShieldCheck } from 'lucide-react';

function RestaurantApp() {
  const {
    menuItems,
    addToCart,
    activeTableNumber,
    setActiveTableNumber,
    cartItemCount,
    activeCustomerOrder,
  } = useRestaurant();

  const [currentView, setCurrentView] = useState<ActiveView>('customer');
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('bistro_is_admin') === 'true';
    }
    return false;
  });

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeDietary, setActiveDietary] = useState<string>('all');

  // Modals state
  const [selectedItemForModal, setSelectedItemForModal] = useState<MenuItem | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [isStaffAuthOpen, setIsStaffAuthOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  // Staging checkout details
  const [pendingTipPercent, setPendingTipPercent] = useState<number>(18);
  const [pendingSplitCount, setPendingSplitCount] = useState<number>(1);

  // Persist admin auth state
  useEffect(() => {
    localStorage.setItem('bistro_is_admin', String(isAdmin));
  }, [isAdmin]);

  // Guard against unauthenticated access to staff views
  const handleViewChange = (view: ActiveView) => {
    if ((view === 'staff' || view === 'qr') && !isAdmin) {
      setIsStaffAuthOpen(true);
      return;
    }
    setCurrentView(view);
  };

  const handleAdminAuthSuccess = () => {
    setIsAdmin(true);
    setCurrentView('staff');
  };

  const handleLogoutStaff = () => {
    setIsAdmin(false);
    setCurrentView('customer');
    localStorage.removeItem('bistro_is_admin');
  };

  // Filter menu items dynamically
  const displayedItems = filterMenuItems(
    menuItems,
    searchQuery,
    selectedCategory,
    activeDietary
  );

  const handleQuickAdd = (item: MenuItem) => {
    addToCart(item, 1, []);
    setIsCartOpen(true);
  };

  const handleProceedToCheckout = (tipPercent: number, splitCount: number) => {
    setPendingTipPercent(tipPercent);
    setPendingSplitCount(splitCount);
    setIsCartOpen(false);
    setIsPaymentOpen(true);
  };

  const handlePaymentSuccess = (order: Order) => {
    setIsPaymentOpen(false);
    setIsTrackerOpen(true);
  };

  const handleLaunchTableCustomerView = (tableNumber: string) => {
    setActiveTableNumber(tableNumber);
    setCurrentView('customer');
  };

  return (
    <div className="min-h-screen spatial-canvas text-stone-100 flex flex-col font-sans selection:bg-amber-500/20 selection:text-amber-300">
      {/* Universal Responsive Navbar */}
      <Navbar
        currentView={currentView}
        isAdmin={isAdmin}
        onViewChange={handleViewChange}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenServiceModal={() => setIsServiceModalOpen(true)}
        onOpenTrackerModal={() => setIsTrackerOpen(true)}
        onOpenStaffAuth={() => setIsStaffAuthOpen(true)}
        onLogoutStaff={handleLogoutStaff}
        onOpenScanner={() => setIsScannerOpen(true)}
      />

      {/* Main View Switching */}
      <main className="flex-1 w-full overflow-x-hidden">
        {currentView === 'customer' && (
          <div className="pb-24">
            {/* Hero & Search Header */}
            <MenuHero
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              activeDietary={activeDietary}
              onDietaryChange={setActiveDietary}
              activeTableNumber={activeTableNumber}
              onOpenServiceModal={() => setIsServiceModalOpen(true)}
              onOpenScanner={() => setIsScannerOpen(true)}
            />

            {/* Category Navigation Bar */}
            <CategoryBar
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />

            {/* Menu Items Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              {displayedItems.length === 0 ? (
                <div className="spatial-glass-card rounded-3xl p-10 text-center max-w-md mx-auto my-6 border border-white/10 shadow-2xl">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto mb-3 border border-amber-500/20">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <h3 className="font-serif font-bold text-lg text-stone-100">
                    No culinary matches found
                  </h3>
                  <p className="text-xs text-stone-400 mt-1 mb-4">
                    Try adjusting your search terms or selecting a different dietary filter.
                  </p>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setActiveDietary('all');
                      setSelectedCategory('all');
                    }}
                    className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-bold rounded-xl text-xs hover:from-amber-400 hover:to-amber-500 shadow-md shadow-amber-500/20 transition-all active:scale-95"
                  >
                    Reset Menu Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                  {displayedItems.map((item) => (
                    <MenuItemCard
                      key={item.id}
                      item={item}
                      onSelectItem={setSelectedItemForModal}
                      onQuickAdd={handleQuickAdd}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Customer Footer with Discreet Staff Portal Link */}
            <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 border-t border-white/10 text-center space-y-3">
              <div className="text-xs text-stone-400">
                <span>Mirchi 360 Mirpurkhas • Authentic Desi, Charcoal BBQ & Fast Food • Table {activeTableNumber}</span>
              </div>
              <div>
                <button
                  onClick={() => setIsStaffAuthOpen(true)}
                  className="inline-flex items-center gap-1.5 text-[11px] text-stone-400 hover:text-amber-300 bg-white/5 hover:bg-white/10 px-3.5 py-1.5 rounded-full transition-colors font-medium border border-white/10 backdrop-blur-md"
                  aria-label="Staff Terminal Login"
                >
                  <Lock className="w-3 h-3 text-amber-400" />
                  <span>Restaurant Staff & Kitchen Access (PIN: 1234)</span>
                </button>
              </div>
            </footer>

            {/* Floating Mobile Sticky Cart Button */}
            {cartItemCount > 0 && !isCartOpen && (
              <div className="fixed bottom-4 inset-x-3 max-w-md mx-auto z-30 sm:hidden">
                <button
                  onClick={() => setIsCartOpen(true)}
                  className="w-full py-3.5 px-4 bg-amber-600 hover:bg-amber-700 text-white rounded-2xl font-bold text-sm shadow-xl shadow-amber-600/30 flex items-center justify-between transition-transform active:scale-98"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-white text-amber-700 flex items-center justify-center text-xs font-black">
                      {cartItemCount}
                    </span>
                    <span>View Your Order</span>
                  </div>
                  <span>Review & Pay →</span>
                </button>
              </div>
            )}

            {/* Persistent Active Order Banner at Bottom if Order is In-Kitchen */}
            {activeCustomerOrder && activeCustomerOrder.status !== 'completed' && !isTrackerOpen && (
              <div className="fixed bottom-4 right-4 z-30 hidden sm:block">
                <button
                  onClick={() => setIsTrackerOpen(true)}
                  className="bg-stone-900 text-white p-3.5 rounded-2xl shadow-xl border border-stone-800 flex items-center gap-3 hover:bg-stone-800 transition-all group"
                >
                  <div className="w-8 h-8 rounded-xl bg-amber-500 text-stone-950 flex items-center justify-center font-bold">
                    <ChefHat className="w-4 h-4 animate-bounce" />
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-bold flex items-center gap-1.5 text-amber-400">
                      <span>Order {activeCustomerOrder.orderNumber}</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                    </div>
                    <div className="text-[11px] text-stone-300">
                      {activeCustomerOrder.status === 'new'
                        ? 'Received by kitchen'
                        : activeCustomerOrder.status === 'preparing'
                        ? 'Cooking on grill station'
                        : 'Ready to serve'}
                    </div>
                  </div>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Staff KDS view: protected */}
        {currentView === 'staff' && isAdmin && <StaffDashboard />}

        {/* QR Table stand manager view: protected */}
        {currentView === 'qr' && isAdmin && (
          <QRCodeStandManager
            onOpenCustomerView={handleLaunchTableCustomerView}
            onOpenScanner={() => setIsScannerOpen(true)}
          />
        )}
      </main>

      {/* In-App Camera QR Code Scanner Modal */}
      <QRScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onTableScanned={(tableNum) => {
          handleLaunchTableCustomerView(tableNum);
        }}
      />

      {/* Staff Authentication PIN Modal */}
      <StaffAuthModal
        isOpen={isStaffAuthOpen}
        onClose={() => setIsStaffAuthOpen(false)}
        onSuccess={handleAdminAuthSuccess}
      />

      {/* Item Customization Modal */}
      <ItemDetailModal
        item={selectedItemForModal}
        onClose={() => setSelectedItemForModal(null)}
        onAddToCart={addToCart}
      />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onProceedToCheckout={handleProceedToCheckout}
      />

      {/* Secure Payment Gateway Modal */}
      <PaymentGatewayModal
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        tipPercent={pendingTipPercent}
        splitCount={pendingSplitCount}
        onPaymentSuccess={handlePaymentSuccess}
      />

      {/* Live Order Tracker Modal */}
      <LiveOrderTrackerModal
        order={activeCustomerOrder}
        isOpen={isTrackerOpen}
        onClose={() => setIsTrackerOpen(false)}
        onOpenServiceModal={() => setIsServiceModalOpen(true)}
      />

      {/* Service Call Modal */}
      <ServiceCallModal
        isOpen={isServiceModalOpen}
        onClose={() => setIsServiceModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <RestaurantProvider>
      <RestaurantApp />
    </RestaurantProvider>
  );
}
