import React, { useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Users,
  Percent,
  Sparkles,
} from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';
import {
  calculateSubtotal,
  calculateTax,
  calculateTip,
  calculateOrderTotal,
  splitBill,
  formatCurrency,
} from '../../utils/orderLogic';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onProceedToCheckout: (tipPercent: number, splitCount: number) => void;
}

const TIP_OPTIONS = [0, 10, 15, 18, 20, 25];

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  onProceedToCheckout,
}) => {
  const { cart, updateCartQuantity, removeFromCart, clearCart, activeTableNumber } =
    useRestaurant();

  const [selectedTip, setSelectedTip] = useState<number>(18);
  const [customTip, setCustomTip] = useState<string>('');
  const [isCustomTip, setIsCustomTip] = useState(false);
  const [splitCount, setSplitCount] = useState<number>(1);

  if (!isOpen) return null;

  const subtotal = calculateSubtotal(cart);
  const tax = calculateTax(subtotal);
  const effectiveTipPercent = isCustomTip ? Math.max(0, parseFloat(customTip) || 0) : selectedTip;
  const tipAmount = calculateTip(subtotal, effectiveTipPercent);
  const orderTotal = calculateOrderTotal(subtotal, tax, tipAmount);
  const splitInfo = splitBill(orderTotal, splitCount);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/80 backdrop-blur-md flex justify-end animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-stone-950/95 backdrop-blur-2xl h-full shadow-[0_0_50px_rgba(0,0,0,0.8)] border-l border-white/10 flex flex-col animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold shadow-[0_0_12px_rgba(245,158,11,0.2)]">
              <ShoppingBag className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-lg text-white leading-tight">
                Table {activeTableNumber} Order
              </h2>
              <p className="text-xs text-stone-400">
                {cart.length} item{cart.length === 1 ? '' : 's'} ready for kitchen
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {cart.length > 0 && (
              <button
                onClick={clearCart}
                className="text-[11px] text-stone-400 hover:text-rose-400 font-medium px-2 py-1 rounded-lg transition-colors"
                title="Clear all items"
              >
                Clear
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 flex items-center justify-center text-stone-300 hover:text-white transition-colors"
              aria-label="Close cart"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content / Cart Items */}
        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(245,158,11,0.15)]">
              <ShoppingBag className="w-8 h-8 stroke-[1.5]" />
            </div>
            <h3 className="font-serif font-bold text-lg text-white mb-1">
              Your tray is empty
            </h3>
            <p className="text-xs text-stone-400 max-w-xs mb-6">
              Select dishes from the menu to build your table’s order. You can customize doneness, sauces, and add-ons.
            </p>
            <button
              onClick={onClose}
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-xl text-xs font-bold shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-colors"
            >
              Explore Menu
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {/* List of Cart Items */}
            <div className="space-y-3">
              {cart.map((item) => (
                <div
                  key={item.cartItemId}
                  className="p-3 bg-white/[0.04] border border-white/[0.08] rounded-2xl flex gap-3 transition-all hover:border-white/15"
                >
                  <img
                    src={item.menuItem.image}
                    alt={item.menuItem.name}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 brightness-95"
                    onError={(e) => {
                      const target = e.currentTarget;
                      const fallback = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';
                      if (target.src !== fallback) {
                        target.src = fallback;
                      }
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1 mb-1">
                      <h4 className="font-semibold text-xs sm:text-sm text-white truncate">
                        {item.menuItem.name}
                      </h4>
                      <span className="font-serif font-bold text-xs sm:text-sm text-amber-400 shrink-0">
                        {formatCurrency(item.itemTotal)}
                      </span>
                    </div>

                    {/* Selected Options list */}
                    {item.selectedOptions.length > 0 && (
                      <div className="text-[11px] text-stone-400 space-y-0.5 mb-1.5">
                        {item.selectedOptions.map((optGroup) => (
                          <div key={optGroup.groupId} className="truncate">
                            <span className="text-stone-500">{optGroup.groupName}: </span>
                            <span className="font-medium text-stone-300">
                              {optGroup.selectedItems.map((i) => i.name).join(', ')}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Special Instructions */}
                    {item.specialInstructions && (
                      <p className="text-[10px] text-amber-300 italic bg-amber-500/10 px-2 py-0.5 rounded-md inline-block mb-1.5 border border-amber-500/20">
                        "{item.specialInstructions}"
                      </p>
                    )}

                    {/* Quantity controls */}
                    <div className="flex items-center justify-between mt-1">
                      <div className="flex items-center bg-white/[0.06] border border-white/10 rounded-lg p-0.5 shadow-inner">
                        <button
                          onClick={() => updateCartQuantity(item.cartItemId, item.quantity - 1)}
                          className="w-6 h-6 flex items-center justify-center text-stone-400 hover:text-white rounded"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-white">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateCartQuantity(item.cartItemId, item.quantity + 1)}
                          className="w-6 h-6 flex items-center justify-center text-stone-400 hover:text-white rounded"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.cartItemId)}
                        className="text-stone-500 hover:text-rose-400 p-1 transition-colors"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Tip Selection */}
            <div className="pt-3 border-t border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-stone-300 flex items-center gap-1.5">
                  <span>Server Gratuity</span>
                  <span className="text-[10px] font-normal text-stone-500">(Direct to waitstaff)</span>
                </span>
                <span className="font-serif font-bold text-amber-400">{formatCurrency(tipAmount)}</span>
              </div>

              <div className="grid grid-cols-6 gap-1.5">
                {TIP_OPTIONS.map((pct) => (
                  <button
                    key={pct}
                    onClick={() => {
                      setSelectedTip(pct);
                      setIsCustomTip(false);
                    }}
                    className={`py-1.5 text-xs font-semibold rounded-lg transition-all border ${
                      !isCustomTip && selectedTip === pct
                        ? 'bg-amber-500 text-stone-950 border-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.3)] font-bold'
                        : 'bg-white/[0.04] text-stone-300 border-white/10 hover:bg-white/[0.08] hover:text-white'
                    }`}
                  >
                    {pct === 0 ? 'None' : `${pct}%`}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  onClick={() => setIsCustomTip(!isCustomTip)}
                  className="text-[11px] text-amber-400 font-medium hover:underline flex items-center gap-1"
                >
                  <Percent className="w-3 h-3" />
                  <span>{isCustomTip ? 'Standard presets' : 'Custom percentage'}</span>
                </button>

                {isCustomTip && (
                  <div className="flex items-center gap-1 w-24">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={customTip}
                      onChange={(e) => setCustomTip(e.target.value)}
                      placeholder="%"
                      className="w-full text-xs p-1 bg-white/[0.06] border border-white/15 rounded text-center text-white focus:outline-hidden focus:border-amber-400"
                    />
                    <span className="text-xs font-bold text-stone-400">%</span>
                  </div>
                )}
              </div>
            </div>

            {/* Split Bill Calculator */}
            <div className="pt-3 border-t border-white/[0.08] bg-white/[0.03] p-3 rounded-2xl border border-white/[0.07]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-stone-300 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-amber-400" />
                  <span>Split Bill Helper</span>
                </span>
                <div className="flex items-center gap-1 bg-white/[0.06] border border-white/10 rounded-lg p-0.5">
                  {[1, 2, 3, 4, 5].map((count) => (
                    <button
                      key={count}
                      onClick={() => setSplitCount(count)}
                      className={`w-6 h-6 text-xs font-bold rounded flex items-center justify-center transition-colors ${
                        splitCount === count
                          ? 'bg-amber-500 text-stone-950 shadow-sm'
                          : 'text-stone-300 hover:bg-white/[0.1]'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>

              {splitCount > 1 && (
                <div className="flex items-center justify-between text-xs text-stone-300 bg-white/[0.04] p-2 rounded-xl border border-white/10 font-medium">
                  <span>Each diner pays ({splitCount} ways):</span>
                  <span className="font-serif font-bold text-sm text-amber-400">
                    {formatCurrency(splitInfo.perPerson)}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Drawer Footer / Totals and CTA */}
        {cart.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-white/10 bg-stone-950 space-y-3 shrink-0">
            {/* Calculation rows */}
            <div className="space-y-1.5 text-xs text-stone-400">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-medium text-white">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>State & Local Tax (8.25%)</span>
                <span className="font-medium text-white">{formatCurrency(tax)}</span>
              </div>
              <div className="flex justify-between">
                <span>Gratuity ({effectiveTipPercent}%)</span>
                <span className="font-medium text-white">{formatCurrency(tipAmount)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-white/10 text-sm font-bold text-white">
                <span>Total Due</span>
                <span className="text-base font-serif text-amber-400 font-black">
                  {formatCurrency(orderTotal)}
                </span>
              </div>
            </div>

            {/* Checkout CTA */}
            <button
              onClick={() => onProceedToCheckout(effectiveTipPercent, splitCount)}
              className="w-full py-3.5 px-4 bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-xl font-bold text-sm shadow-[0_0_20px_rgba(245,158,11,0.35)] transition-all flex items-center justify-between group active:scale-[0.99]"
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                <span>Instant Checkout</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-serif font-black">{formatCurrency(orderTotal)}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>

            <div className="flex items-center justify-center gap-2 text-[10px] text-stone-500">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Spatial Encrypted Checkout • Sent directly to Table {activeTableNumber}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
