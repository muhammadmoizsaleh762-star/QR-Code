import React, { useState } from 'react';
import { X, Lock, ShieldCheck, KeyRound, AlertCircle, ArrowRight } from 'lucide-react';

interface StaffAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const StaffAuthModal: React.FC<StaffAuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleVerify = (code: string) => {
    if (code === '1234' || code === '8888' || code === '0000') {
      setError(null);
      setPin('');
      onSuccess();
      onClose();
    } else {
      setError('Invalid Staff PIN. Use demo code: 1234');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleVerify(pin);
  };

  const handleQuickDemoAccess = () => {
    setPin('1234');
    handleVerify('1234');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="relative bg-stone-950/95 backdrop-blur-2xl rounded-3xl max-w-sm w-full overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.9)] border border-white/10 p-6 animate-in zoom-in-95 duration-150">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 flex items-center justify-center text-stone-300 hover:text-white transition-colors"
          aria-label="Close staff login"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center mx-auto shadow-[0_0_15px_rgba(245,158,11,0.25)]">
            <Lock className="w-6 h-6" />
          </div>

          <div>
            <h3 className="font-serif font-bold text-lg text-white">
              Staff & Kitchen Terminal
            </h3>
            <p className="text-xs text-stone-400 mt-0.5">
              Restricted to restaurant staff, chefs & floor managers.
            </p>
          </div>

          {error && (
            <div className="p-2.5 bg-rose-500/15 border border-rose-500/30 text-rose-300 rounded-xl text-xs flex items-center justify-center gap-1.5 font-medium">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1.5">
                Enter 4-Digit Staff PIN
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value.replace(/\D/g, ''));
                  setError(null);
                }}
                placeholder="••••"
                className="w-full text-center text-2xl tracking-[0.5em] font-mono py-2.5 bg-white/[0.04] border border-white/15 rounded-xl text-white placeholder:text-stone-600 focus:outline-hidden focus:ring-2 focus:ring-amber-500/30 focus:border-amber-400 shadow-inner"
                autoFocus
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded-xl shadow-[0_0_18px_rgba(245,158,11,0.35)] transition-all flex items-center justify-center gap-2 active:scale-98"
            >
              <KeyRound className="w-4 h-4" />
              <span>Unlock Staff Operations</span>
            </button>

            {/* Quick Demo Bypass */}
            <div className="pt-2 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={handleQuickDemoAccess}
                className="w-full py-2 bg-white/[0.04] hover:bg-white/[0.08] text-amber-300 text-xs font-semibold rounded-xl border border-white/10 transition-colors flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                <span>Demo Fast Access (PIN: 1234)</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
