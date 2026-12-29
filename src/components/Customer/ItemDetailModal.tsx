import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, Check, AlertCircle, Sparkles, Clock, Flame } from 'lucide-react';
import { MenuItem, MenuOptionItem, SelectedOption } from '../../types/restaurant';
import { formatCurrency } from '../../utils/orderLogic';

interface ItemDetailModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onAddToCart: (
    item: MenuItem,
    quantity: number,
    selectedOptions: SelectedOption[],
    specialInstructions?: string
  ) => void;
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({
  item,
  onClose,
  onAddToCart,
}) => {
  if (!item) return null;

  const [quantity, setQuantity] = useState(1);
  const [selectedGroups, setSelectedGroups] = useState<Record<string, MenuOptionItem[]>>({});
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (item.optionGroups) {
      const initial: Record<string, MenuOptionItem[]> = {};
      item.optionGroups.forEach((group) => {
        if (group.required && group.options.length > 0) {
          initial[group.id] = [group.options[0]];
        } else {
          initial[group.id] = [];
        }
      });
      setSelectedGroups(initial);
    }
    setQuantity(1);
    setSpecialInstructions('');
    setValidationError(null);
  }, [item]);

  const handleSelectSingle = (groupId: string, option: MenuOptionItem) => {
    setSelectedGroups((prev) => ({
      ...prev,
      [groupId]: [option],
    }));
    setValidationError(null);
  };

  const handleToggleMultiple = (groupId: string, option: MenuOptionItem) => {
    setSelectedGroups((prev) => {
      const current = prev[groupId] || [];
      const exists = current.some((o) => o.id === option.id);
      if (exists) {
        return {
          ...prev,
          [groupId]: current.filter((o) => o.id !== option.id),
        };
      } else {
        return {
          ...prev,
          [groupId]: [...current, option],
        };
      }
    });
    setValidationError(null);
  };

  const optionsExtraTotal = Object.values(selectedGroups).reduce((acc, optionsList) => {
    return acc + optionsList.reduce((sum, opt) => sum + opt.price, 0);
  }, 0);

  const unitPrice = item.price + optionsExtraTotal;
  const totalPrice = unitPrice * quantity;

  const handleSubmit = () => {
    if (item.optionGroups) {
      for (const group of item.optionGroups) {
        if (group.required) {
          const selected = selectedGroups[group.id] || [];
          if (selected.length === 0) {
            setValidationError(`Please select an option for: "${group.name}"`);
            return;
          }
        }
      }
    }

    const formattedSelections: SelectedOption[] = (item.optionGroups || []).map((grp) => ({
      groupId: grp.id,
      groupName: grp.name,
      selectedItems: selectedGroups[grp.id] || [],
    })).filter((s) => s.selectedItems.length > 0);

    onAddToCart(item, quantity, formattedSelections, specialInstructions);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div className="relative bg-stone-950/90 backdrop-blur-2xl rounded-3xl max-w-lg w-full overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.9)] border border-white/10 animate-in zoom-in-95 duration-150 flex flex-col max-h-[92vh]">
        {/* Header Image */}
        <div className="relative h-52 sm:h-60 w-full overflow-hidden bg-stone-900 shrink-0">
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover brightness-95"
            onError={(e) => {
              const target = e.currentTarget;
              const fallback = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';
              if (target.src !== fallback) {
                target.src = fallback;
              }
            }}
          />
          <div className="absolute inset-0 bg-linear-to-t from-stone-950 via-transparent to-transparent opacity-90" />

          <button
            onClick={onClose}
            className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-stone-950/70 hover:bg-stone-900 text-stone-200 hover:text-white flex items-center justify-center backdrop-blur-md border border-white/10 transition-colors shadow-lg"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute bottom-3 left-3.5 flex items-center gap-2">
            <span className="px-2.5 py-1 bg-stone-950/80 backdrop-blur-md text-stone-200 border border-white/10 text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-sm">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>{item.prepTimeMinutes} mins prep</span>
            </span>
            {item.calories && (
              <span className="px-2.5 py-1 bg-stone-950/80 backdrop-blur-md text-stone-200 border border-white/10 text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-sm">
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                <span>{item.calories} kcal</span>
              </span>
            )}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          <div>
            <div className="flex items-start justify-between gap-3 mb-1.5">
              <h2 className="font-serif font-bold text-xl sm:text-2xl text-white">
                {item.name}
              </h2>
              <span className="font-serif font-bold text-xl text-amber-400 shrink-0">
                {formatCurrency(item.price)}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-stone-400 leading-relaxed">
              {item.description}
            </p>
          </div>

          {/* Validation Banner */}
          {validationError && (
            <div className="p-3 bg-rose-500/15 border border-rose-500/30 text-rose-300 rounded-xl text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Option Groups */}
          {item.optionGroups && item.optionGroups.map((group) => {
            const isSingle = group.required && (!group.maxSelect || group.maxSelect === 1);
            const selectedList = selectedGroups[group.id] || [];

            return (
              <div key={group.id} className="space-y-3 pt-3 border-t border-white/[0.08]">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-white text-sm flex items-center gap-2">
                    <span>{group.name}</span>
                    {group.required ? (
                      <span className="text-[10px] uppercase font-bold text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded-md border border-amber-500/30">
                        Required
                      </span>
                    ) : (
                      <span className="text-[10px] text-stone-500 font-normal">
                        Optional
                      </span>
                    )}
                  </h4>
                  <span className="text-[11px] text-stone-500">
                    {isSingle ? 'Choose 1' : 'Select all that apply'}
                  </span>
                </div>

                <div className="space-y-2">
                  {group.options.map((opt) => {
                    const isSelected = selectedList.some((s) => s.id === opt.id);

                    return (
                      <div
                        key={opt.id}
                        onClick={() => {
                          if (isSingle) {
                            handleSelectSingle(group.id, opt);
                          } else {
                            handleToggleMultiple(group.id, opt);
                          }
                        }}
                        className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                          isSelected
                            ? 'border-amber-400/80 bg-amber-500/15 text-white shadow-[0_0_12px_rgba(245,158,11,0.15)]'
                            : 'border-white/10 hover:border-white/20 bg-white/[0.03] text-stone-300'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-4 h-4 rounded-${isSingle ? 'full' : 'md'} border flex items-center justify-center transition-colors ${
                              isSelected
                                ? 'bg-amber-500 border-amber-400 text-stone-950'
                                : 'border-stone-600 bg-stone-900'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <span className="text-xs sm:text-sm font-medium">{opt.name}</span>
                        </div>
                        {opt.price > 0 && (
                          <span className="text-xs font-serif font-bold text-amber-400">
                            +{formatCurrency(opt.price)}
                          </span>
                        )}
                        {opt.price < 0 && (
                          <span className="text-xs font-serif font-bold text-emerald-400">
                            {formatCurrency(opt.price)}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Special Instructions */}
          <div className="space-y-2 pt-3 border-t border-white/[0.08]">
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400">
              Kitchen Notes & Allergy Info
            </label>
            <textarea
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="e.g., No cilantro, dressing on the side, severe nut allergy..."
              rows={2}
              className="w-full p-3 text-xs sm:text-sm bg-white/[0.04] rounded-xl border border-white/10 focus:outline-hidden focus:ring-2 focus:ring-amber-500/30 focus:border-amber-400 text-white placeholder:text-stone-500 shadow-inner"
            />
          </div>
        </div>

        {/* Modal Footer with Quantity & Total */}
        <div className="p-4 sm:p-5 border-t border-white/10 bg-stone-950/80 shrink-0 flex items-center gap-3">
          {/* Quantity stepper */}
          <div className="flex items-center bg-white/[0.06] border border-white/10 rounded-xl p-1 shadow-inner">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-stone-300 hover:text-white hover:bg-white/[0.1] disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-8 text-center font-bold text-sm text-white">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-stone-300 hover:text-white hover:bg-white/[0.1] transition-colors"
              aria-label="Increase quantity"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Add to Cart CTA */}
          <button
            onClick={handleSubmit}
            className="flex-1 py-3.5 px-4 bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-xl font-bold text-sm shadow-[0_0_20px_rgba(245,158,11,0.35)] transition-all flex items-center justify-between active:scale-[0.99]"
          >
            <span>Add to Order</span>
            <span className="font-serif font-black">{formatCurrency(totalPrice)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
