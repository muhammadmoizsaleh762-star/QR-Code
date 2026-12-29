import React, { useState } from 'react';
import {
  X,
  BellRing,
  Droplets,
  Receipt,
  Sparkles,
  UtensilsCrossed,
  MessageSquare,
  CheckCircle2,
} from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';
import { ServiceRequestType } from '../../types/restaurant';

interface ServiceCallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const REQUEST_TYPES: {
  type: ServiceRequestType;
  title: string;
  description: string;
  icon: any;
  color: string;
}[] = [
  {
    type: 'water',
    title: 'Water Refill',
    description: 'Chilled iced water or sparkling carafe',
    icon: Droplets,
    color: 'text-sky-400 bg-sky-500/15 border-sky-500/30',
  },
  {
    type: 'waiter',
    title: 'Call Server',
    description: 'Server will visit table promptly',
    icon: BellRing,
    color: 'text-amber-400 bg-amber-500/15 border-amber-500/30',
  },
  {
    type: 'cutlery',
    title: 'Cutlery & Napkins',
    description: 'Extra silverware, plates, or napkins',
    icon: UtensilsCrossed,
    color: 'text-purple-400 bg-purple-500/15 border-purple-500/30',
  },
  {
    type: 'bill',
    title: 'Printed Bill',
    description: 'Server will bring physical check & slip',
    icon: Receipt,
    color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
  },
];

export const ServiceCallModal: React.FC<ServiceCallModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { createServiceRequest, activeTableNumber } = useRestaurant();

  const [selectedType, setSelectedType] = useState<ServiceRequestType>('water');
  const [customNote, setCustomNote] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = () => {
    createServiceRequest(selectedType, customNote);
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setCustomNote('');
      onClose();
    }, 1400);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div className="relative bg-stone-950/95 backdrop-blur-2xl rounded-3xl max-w-md w-full overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.9)] border border-white/10 p-6 animate-in zoom-in-95 duration-150">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 flex items-center justify-center text-stone-300 hover:text-white transition-colors"
          aria-label="Close service modal"
        >
          <X className="w-4 h-4" />
        </button>

        {isSubmitted ? (
          <div className="py-8 flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)]">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-white">
                Staff Notified!
              </h3>
              <p className="text-xs text-stone-400 mt-1 max-w-xs mx-auto">
                Your server has received the notification for Table {activeTableNumber} and will be with you right away.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shadow-[0_0_12px_rgba(245,158,11,0.2)]">
                <BellRing className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-lg text-white">
                  Request Table Service
                </h3>
                <p className="text-xs text-stone-400">
                  Table {activeTableNumber} • Instant ping to staff dashboard
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {REQUEST_TYPES.map((req) => {
                const isSelected = selectedType === req.type;
                const IconComponent = req.icon;

                return (
                  <button
                    key={req.type}
                    type="button"
                    onClick={() => setSelectedType(req.type)}
                    className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/15 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                        : 'border-white/10 hover:border-white/20 bg-white/[0.03]'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center mb-2 border ${req.color}`}>
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-semibold text-xs text-white">
                        {req.title}
                      </div>
                      <div className="text-[10px] text-stone-400 line-clamp-1">
                        {req.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-400 mb-1">
                Optional note for your server
              </label>
              <input
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="e.g. 2 glasses of ice, sparkling water"
                className="w-full px-3 py-2 text-xs bg-white/[0.04] border border-white/10 rounded-xl text-white placeholder:text-stone-500 focus:outline-hidden focus:border-amber-400"
              />
            </div>

            <button
              onClick={handleSubmit}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs rounded-xl shadow-[0_0_18px_rgba(245,158,11,0.35)] transition-all flex items-center justify-center gap-2 active:scale-98"
            >
              <BellRing className="w-4 h-4 stroke-[2.5]" />
              <span>Send Request to Server</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
