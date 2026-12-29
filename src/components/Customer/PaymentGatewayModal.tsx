import React, { useState } from 'react';
import {
  X,
  CreditCard,
  Lock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  Wallet,
  Sparkles,
  ArrowRight,
  Loader2,
  DollarSign,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useRestaurant } from '../../context/RestaurantContext';
import { PaymentMethod, Order } from '../../types/restaurant';
import {
  validateCreditCard,
  validateCardExpiry,
  validateCVV,
  formatCurrency,
  calculateOrderTotal,
  calculateTax,
  calculateTip,
  calculateSubtotal,
  splitBill,
} from '../../utils/orderLogic';

interface PaymentGatewayModalProps {
  isOpen: boolean;
  onClose: () => void;
  tipPercent: number;
  splitCount: number;
  onPaymentSuccess: (order: Order) => void;
}

export const PaymentGatewayModal: React.FC<PaymentGatewayModalProps> = ({
  isOpen,
  onClose,
  tipPercent,
  splitCount,
  onPaymentSuccess,
}) => {
  const { cart, activeTableNumber, checkoutOrder } = useRestaurant();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [customerName, setCustomerName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');

  const [isProcessing, setIsProcessing] = useState(false);
  const [processStep, setProcessStep] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  const subtotal = calculateSubtotal(cart);
  const tax = calculateTax(subtotal);
  const tipAmount = calculateTip(subtotal, tipPercent);
  const total = calculateOrderTotal(subtotal, tax, tipAmount);
  const splitInfo = splitBill(total, splitCount);

  const cardValidation = validateCreditCard(cardNumber);

  const handleCardNumberChange = (raw: string) => {
    const clean = raw.replace(/\D/g, '').substring(0, 16);
    const formatted = clean.match(/.{1,4}/g)?.join(' ') || clean;
    setCardNumber(formatted);
    setFormError(null);
  };

  const handleExpiryChange = (raw: string) => {
    let clean = raw.replace(/\D/g, '').substring(0, 4);
    if (clean.length > 2) {
      clean = `${clean.substring(0, 2)}/${clean.substring(2, 4)}`;
    }
    setCardExpiry(clean);
    setFormError(null);
  };

  const fillTestCard = (type: 'visa' | 'mastercard') => {
    if (type === 'visa') {
      setCardNumber('4111 1111 1111 1111');
      setCardExpiry('12/28');
      setCardCvv('789');
      setCustomerName('Jordan Taylor');
    } else {
      setCardNumber('5500 0000 0000 0004');
      setCardExpiry('09/29');
      setCardCvv('321');
      setCustomerName('Alex Rivera');
    }
    setFormError(null);
  };

  const handleProcessPayment = async () => {
    setFormError(null);

    if (paymentMethod === 'card') {
      if (!customerName.trim()) {
        setFormError('Please enter the Cardholder Name');
        return;
      }

      if (!cardValidation.isValid) {
        setFormError('Please enter a valid 16-digit card number (Luhn verified)');
        return;
      }

      const [expM, expY] = cardExpiry.split('/');
      if (!expM || !expY || !validateCardExpiry(expM, expY)) {
        setFormError('Please enter a valid expiration date (MM/YY)');
        return;
      }

      if (!validateCVV(cardCvv, cardValidation.cardType)) {
        setFormError('Please enter a valid 3-digit security code (CVV)');
        return;
      }
    }

    setIsProcessing(true);
    setProcessStep('Encrypting payload with 256-Bit SSL token...');

    try {
      await new Promise((res) => setTimeout(res, 600));
      setProcessStep('Contacting acquiring bank network...');

      await new Promise((res) => setTimeout(res, 650));
      setProcessStep('Verifying 3D Secure biometric authentication...');

      await new Promise((res) => setTimeout(res, 500));
      setProcessStep('Payment Authorized! Firing order to kitchen...');

      const order = await checkoutOrder({
        tipPercentage: tipPercent,
        splitCount,
        paymentMethod,
        customerNotes,
        customerName: customerName || `Guest at Table ${activeTableNumber}`,
      });

      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {
        // ignore
      }

      setIsProcessing(false);
      onPaymentSuccess(order);
    } catch (err: any) {
      setIsProcessing(false);
      setFormError(err.message || 'Payment processing failed. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div className="relative bg-stone-950/95 backdrop-blur-2xl rounded-3xl max-w-lg w-full overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.9)] border border-white/10 animate-in zoom-in-95 duration-150 flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-white/10 bg-white/[0.02] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shadow-[0_0_12px_rgba(16,185,129,0.2)]">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-bold text-lg text-white">
                  Secure Checkout Gateway
                </h3>
                <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-white/[0.08] text-stone-300 border border-white/10">
                  PCI-DSS
                </span>
              </div>
              <p className="text-xs text-stone-400">
                Table {activeTableNumber} • 256-bit End-to-End Encryption
              </p>
            </div>
          </div>

          {!isProcessing && (
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 flex items-center justify-center text-stone-300 hover:text-white transition-colors"
              aria-label="Close payment modal"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Processing State */}
        {isProcessing ? (
          <div className="p-10 flex flex-col items-center justify-center text-center space-y-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-amber-500/20 border-t-amber-400 animate-spin" />
              <ShieldCheck className="w-7 h-7 text-amber-400 absolute inset-0 m-auto" />
            </div>
            <div>
              <h4 className="font-serif font-bold text-lg text-white mb-1">
                Processing Secure Payment
              </h4>
              <p className="text-xs text-amber-400 font-medium animate-pulse">
                {processStep}
              </p>
            </div>
            <p className="text-[11px] text-stone-500 max-w-xs">
              Please do not close or refresh this tab. We are verifying with your banking network.
            </p>
          </div>
        ) : (
          <div className="p-5 sm:p-6 space-y-5 overflow-y-auto max-h-[80vh]">
            {/* Amount Summary Spatial Pill */}
            <div className="bg-white/[0.03] p-4 rounded-2xl border border-white/10 flex items-center justify-between shadow-inner">
              <div>
                <span className="text-xs text-stone-400 font-medium">Total Charge</span>
                <div className="text-2xl font-serif font-black text-amber-400">
                  {formatCurrency(total)}
                </div>
                {splitCount > 1 && (
                  <span className="text-[11px] text-stone-300 font-semibold">
                    {splitCount} diners: {formatCurrency(splitInfo.perPerson)} each
                  </span>
                )}
              </div>
              <div className="text-right text-xs text-stone-400 space-y-0.5">
                <div>Items: {formatCurrency(subtotal)}</div>
                <div>Tax: {formatCurrency(tax)}</div>
                <div>Tip ({tipPercent}%): {formatCurrency(tipAmount)}</div>
              </div>
            </div>

            {/* Error Message */}
            {formError && (
              <div className="p-3 bg-rose-500/15 border border-rose-500/30 text-rose-300 rounded-xl text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Payment Method Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-stone-400 uppercase tracking-wider">
                Select Payment Method
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all ${
                    paymentMethod === 'card'
                      ? 'border-amber-400 bg-amber-500/15 text-amber-300 font-bold shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                      : 'border-white/10 hover:border-white/20 bg-white/[0.02] text-stone-300'
                  }`}
                >
                  <CreditCard className="w-5 h-5 text-amber-400" />
                  <span className="text-xs">Credit Card</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('apple_pay')}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all ${
                    paymentMethod === 'apple_pay'
                      ? 'border-amber-400 bg-amber-500/15 text-amber-300 font-bold shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                      : 'border-white/10 hover:border-white/20 bg-white/[0.02] text-stone-300'
                  }`}
                >
                  <Smartphone className="w-5 h-5 text-stone-300" />
                  <span className="text-xs">Apple / G-Pay</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('cash')}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all ${
                    paymentMethod === 'cash'
                      ? 'border-emerald-400 bg-emerald-500/15 text-emerald-300 font-bold shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                      : 'border-white/10 hover:border-white/20 bg-white/[0.02] text-stone-300'
                  }`}
                >
                  <DollarSign className="w-5 h-5 text-emerald-400" />
                  <span className="text-xs">Pay at Table</span>
                </button>
              </div>
            </div>

            {/* Card Inputs */}
            {paymentMethod === 'card' && (
              <div className="space-y-3.5 bg-white/[0.03] p-4 rounded-2xl border border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-stone-300">Card Information</span>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-stone-500">Autofill:</span>
                    <button
                      type="button"
                      onClick={() => fillTestCard('visa')}
                      className="text-[10px] bg-white/[0.06] hover:bg-white/[0.12] text-stone-300 px-2 py-0.5 rounded-md font-medium border border-white/10 transition-colors"
                    >
                      Visa
                    </button>
                    <button
                      type="button"
                      onClick={() => fillTestCard('mastercard')}
                      className="text-[10px] bg-white/[0.06] hover:bg-white/[0.12] text-stone-300 px-2 py-0.5 rounded-md font-medium border border-white/10 transition-colors"
                    >
                      Mastercard
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-stone-400 mb-1">
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      setFormError(null);
                    }}
                    placeholder="e.g. Jordan Taylor"
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-white/[0.04] border border-white/15 rounded-xl text-white placeholder:text-stone-500 focus:outline-hidden focus:border-amber-400"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-semibold text-stone-400">
                      Card Number
                    </label>
                    <span className="text-[10px] font-bold uppercase text-amber-400">
                      {cardValidation.cardType !== 'unknown' ? cardValidation.cardType : ''}
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => handleCardNumberChange(e.target.value)}
                      placeholder="4000 0000 0000 0000"
                      maxLength={19}
                      className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white/[0.04] border border-white/15 rounded-xl text-white placeholder:text-stone-500 focus:outline-hidden focus:border-amber-400 font-mono"
                    />
                    <CreditCard className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-400 mb-1">
                      Expiration (MM/YY)
                    </label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => handleExpiryChange(e.target.value)}
                      placeholder="12/28"
                      maxLength={5}
                      className="w-full px-3 py-2 text-xs sm:text-sm bg-white/[0.04] border border-white/15 rounded-xl text-white placeholder:text-stone-500 focus:outline-hidden focus:border-amber-400 font-mono text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-400 mb-1">
                      Security Code (CVV)
                    </label>
                    <input
                      type="password"
                      value={cardCvv}
                      onChange={(e) => {
                        setCardCvv(e.target.value.replace(/\D/g, '').substring(0, 4));
                        setFormError(null);
                      }}
                      placeholder="•••"
                      maxLength={4}
                      className="w-full px-3 py-2 text-xs sm:text-sm bg-white/[0.04] border border-white/15 rounded-xl text-white placeholder:text-stone-500 focus:outline-hidden focus:border-amber-400 font-mono text-center tracking-widest"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Apple / Google Pay info */}
            {paymentMethod === 'apple_pay' && (
              <div className="p-4 bg-white/[0.03] rounded-2xl text-center space-y-2 border border-white/10">
                <Smartphone className="w-8 h-8 text-amber-400 mx-auto" />
                <h4 className="font-semibold text-sm text-white">
                  Fast 1-Tap Biometric Checkout
                </h4>
                <p className="text-xs text-stone-400 max-w-xs mx-auto">
                  Click below to authorize securely with Apple Pay or Google Pay token using Face ID or Touch ID.
                </p>
              </div>
            )}

            {/* Cash at Table info */}
            {paymentMethod === 'cash' && (
              <div className="p-4 bg-emerald-500/10 rounded-2xl text-center space-y-2 border border-emerald-500/20">
                <DollarSign className="w-8 h-8 text-emerald-400 mx-auto" />
                <h4 className="font-semibold text-sm text-emerald-300">
                  Pay Cash or Card at Your Table
                </h4>
                <p className="text-xs text-stone-400 max-w-xs mx-auto">
                  Your order will be sent to the kitchen immediately. Your server will bring the physical check or wireless terminal after your meal.
                </p>
              </div>
            )}

            {/* Customer dietary/special notes */}
            <div>
              <label className="block text-xs font-semibold text-stone-400 mb-1">
                Order Notes for Kitchen (Optional)
              </label>
              <input
                type="text"
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                placeholder="e.g. Please bring drinks first, celebratory dinner"
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white/[0.04] border border-white/15 rounded-xl text-white placeholder:text-stone-500 focus:outline-hidden focus:border-amber-400"
              />
            </div>

            {/* Action Button */}
            <button
              onClick={handleProcessPayment}
              className="w-full py-3.5 px-4 bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-xl font-bold text-sm shadow-[0_0_20px_rgba(245,158,11,0.35)] transition-all flex items-center justify-center gap-2 active:scale-[0.99]"
            >
              <Lock className="w-4 h-4 stroke-[2.5]" />
              <span>
                {paymentMethod === 'card'
                  ? `Authorize & Pay ${formatCurrency(total)}`
                  : paymentMethod === 'apple_pay'
                  ? `Pay with Wallet ${formatCurrency(total)}`
                  : `Place Order & Pay at Table`}
              </span>
            </button>

            {/* Security Guarantee Badges */}
            <div className="pt-2 flex items-center justify-center gap-4 text-[10px] text-stone-500">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>256-Bit SSL Encrypted</span>
              </span>
              <span className="flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-stone-500" />
                <span>Tokenized Checkout</span>
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
