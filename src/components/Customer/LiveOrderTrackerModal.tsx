import React from 'react';
import {
  X,
  Clock,
  CheckCircle2,
  ChefHat,
  Flame,
  Utensils,
  Receipt,
  Printer,
  Sparkles,
  MapPin,
  BellRing,
} from 'lucide-react';
import { Order, OrderStatus } from '../../types/restaurant';
import { formatCurrency } from '../../utils/orderLogic';

interface LiveOrderTrackerModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenServiceModal: () => void;
}

const STATUS_STEPS: {
  status: OrderStatus;
  title: string;
  description: string;
  icon: any;
}[] = [
  {
    status: 'new',
    title: 'Order Confirmed',
    description: 'Ticket received by executive chef',
    icon: CheckCircle2,
  },
  {
    status: 'preparing',
    title: 'Cooking on Station',
    description: 'Fresh ingredients fired on line stations',
    icon: Flame,
  },
  {
    status: 'ready',
    title: 'Plated & Ready',
    description: 'Final quality check by chef; being brought to table',
    icon: ChefHat,
  },
  {
    status: 'completed',
    title: 'Served to Table',
    description: 'Delivered directly to Table station',
    icon: Utensils,
  },
];

export const LiveOrderTrackerModal: React.FC<LiveOrderTrackerModalProps> = ({
  order,
  isOpen,
  onClose,
  onOpenServiceModal,
}) => {
  if (!isOpen || !order) return null;

  const getStepIndex = (status: OrderStatus): number => {
    switch (status) {
      case 'new':
        return 0;
      case 'preparing':
        return 1;
      case 'ready':
        return 2;
      case 'served':
      case 'completed':
        return 3;
      default:
        return 0;
    }
  };

  const currentStepIdx = getStepIndex(order.status);
  const minutesElapsed = Math.floor((Date.now() - order.createdAt) / (1000 * 60));
  const remainingEstimate = Math.max(1, order.estimatedMinutes - minutesElapsed);

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div className="relative bg-stone-950/95 backdrop-blur-2xl rounded-3xl max-w-lg w-full overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.9)] border border-white/10 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-5 border-b border-white/10 bg-white/[0.02] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shadow-[0_0_12px_rgba(245,158,11,0.2)]">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-bold text-lg text-white">
                  Live Order Tracker
                </h3>
                <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-amber-500 text-stone-950 uppercase tracking-wider">
                  {order.status}
                </span>
              </div>
              <p className="text-xs text-stone-400">
                Order {order.orderNumber} • Table {order.tableNumber}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 flex items-center justify-center text-stone-300 hover:text-white transition-colors"
            aria-label="Close tracker"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {/* Estimated countdown spatial card */}
          {order.status !== 'completed' && order.status !== 'cancelled' && (
            <div className="bg-linear-to-r from-amber-500/15 via-orange-500/10 to-amber-500/5 border border-amber-500/30 p-4 rounded-2xl flex items-center justify-between shadow-[0_0_20px_rgba(245,158,11,0.1)]">
              <div>
                <div className="flex items-center gap-1.5 text-xs text-amber-400 font-semibold mb-0.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Estimated Kitchen Time</span>
                </div>
                <div className="text-2xl font-serif font-bold text-white">
                  ~{remainingEstimate} minutes
                </div>
                <p className="text-[11px] text-stone-400">
                  Placed {minutesElapsed === 0 ? 'just now' : `${minutesElapsed} min ago`}
                </p>
              </div>

              <div className="w-12 h-12 rounded-2xl bg-amber-500 text-stone-950 flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.35)]">
                <Flame className="w-6 h-6 animate-pulse" />
              </div>
            </div>
          )}

          {/* Stepper */}
          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-400">
              Kitchen Preparation Status
            </h4>

            <div className="space-y-3">
              {STATUS_STEPS.map((step, idx) => {
                const isPassed = currentStepIdx >= idx;
                const isCurrent = currentStepIdx === idx;
                const IconComponent = step.icon;

                return (
                  <div
                    key={step.status}
                    className={`p-3.5 rounded-2xl border transition-all flex items-start gap-3.5 ${
                      isCurrent
                        ? 'bg-amber-500/15 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
                        : isPassed
                        ? 'bg-white/[0.04] border-white/10 text-stone-300'
                        : 'bg-white/[0.01] border-white/5 text-stone-600'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isCurrent
                          ? 'bg-amber-500 text-stone-950 shadow-[0_0_10px_rgba(245,158,11,0.4)]'
                          : isPassed
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-white/[0.03] text-stone-600 border border-white/5'
                      }`}
                    >
                      <IconComponent className="w-4 h-4" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div className={`font-semibold text-xs sm:text-sm ${isCurrent ? 'text-white' : isPassed ? 'text-stone-200' : 'text-stone-500'}`}>
                          {step.title}
                        </div>
                        {isCurrent && (
                          <span className="text-[10px] font-bold text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded-md animate-pulse border border-amber-500/30">
                            Active
                          </span>
                        )}
                        {isPassed && !isCurrent && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        )}
                      </div>
                      <p className="text-xs text-stone-400 mt-0.5">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Itemized Order Receipt */}
          <div className="border-t border-white/10 pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                <Receipt className="w-3.5 h-3.5" />
                <span>Itemized Receipt</span>
              </h4>
              <button
                onClick={handlePrintReceipt}
                className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 font-medium transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
            </div>

            <div className="bg-white/[0.03] rounded-2xl p-4 border border-white/10 space-y-2.5 text-xs">
              <div className="divide-y divide-white/[0.08]">
                {order.items.map((it) => (
                  <div key={it.cartItemId} className="py-2 first:pt-0 last:pb-0">
                    <div className="flex justify-between font-medium text-stone-200">
                      <span>
                        {it.quantity}x {it.menuItem.name}
                      </span>
                      <span className="font-serif text-amber-400">{formatCurrency(it.itemTotal)}</span>
                    </div>
                    {it.selectedOptions.length > 0 && (
                      <p className="text-[11px] text-stone-400">
                        {it.selectedOptions
                          .map((g) => g.selectedItems.map((s) => s.name).join(', '))
                          .join(' · ')}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-white/10 space-y-1 text-stone-400">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-stone-300">{formatCurrency(order.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span className="text-stone-300">{formatCurrency(order.tax)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Gratuity ({order.tipPercentage}%)</span>
                  <span className="text-stone-300">{formatCurrency(order.tip)}</span>
                </div>
                <div className="flex justify-between font-bold text-white text-sm pt-1.5 border-t border-white/10">
                  <span>Total Paid ({order.paymentMethod.replace('_', ' ').toUpperCase()})</span>
                  <span className="font-serif text-amber-400 font-black">{formatCurrency(order.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-4 sm:p-5 border-t border-white/10 bg-stone-950 flex items-center justify-between gap-3 shrink-0">
          <button
            onClick={() => {
              onClose();
              onOpenServiceModal();
            }}
            className="flex-1 py-2.5 px-3 bg-white/[0.06] hover:bg-white/[0.12] text-stone-200 border border-white/10 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            <BellRing className="w-3.5 h-3.5 text-amber-400" />
            <span>Need Service at Table</span>
          </button>

          <button
            onClick={onClose}
            className="flex-1 py-2.5 px-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl text-xs transition-colors shadow-[0_0_12px_rgba(245,158,11,0.3)]"
          >
            Back to Menu
          </button>
        </div>
      </div>
    </div>
  );
};
