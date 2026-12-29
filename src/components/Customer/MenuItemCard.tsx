import React from 'react';
import { Plus, Clock, Flame, Sparkles, AlertCircle } from 'lucide-react';
import { MenuItem } from '../../types/restaurant';
import { formatCurrency } from '../../utils/orderLogic';

interface MenuItemCardProps {
  item: MenuItem;
  onSelectItem: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
}

const DIETARY_LABELS: Record<string, { label: string; color: string }> = {
  'chef-special': { label: 'Chef Special', color: 'text-amber-400' },
  'vegetarian': { label: 'Vegetarian', color: 'text-emerald-400' },
  'vegan': { label: 'Vegan', color: 'text-green-400' },
  'gluten-free': { label: 'Gluten-Free', color: 'text-amber-300' },
  'halal': { label: 'Halal', color: 'text-blue-400' },
  'spicy': { label: '🌶️ Spicy', color: 'text-rose-400' },
};

const DEFAULT_FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';

export const MenuItemCard: React.FC<MenuItemCardProps> = ({
  item,
  onSelectItem,
  onQuickAdd,
}) => {
  const hasOptions = item.optionGroups && item.optionGroups.length > 0;

  return (
    <div
      onClick={() => item.isAvailable && onSelectItem(item)}
      className={`group relative rounded-2xl overflow-hidden transition-all duration-300 flex flex-col justify-between ${
        item.isAvailable
          ? 'spatial-glass-card cursor-pointer hover:-translate-y-1'
          : 'opacity-50 cursor-not-allowed bg-white/[0.02] border border-white/5'
      }`}
    >
      <div>
        {/* Dish Image */}
        <div className="relative aspect-16/10 w-full overflow-hidden bg-stone-900">
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 brightness-95 group-hover:brightness-105"
            loading="lazy"
            onError={(e) => {
              const target = e.currentTarget;
              if (target.src !== DEFAULT_FALLBACK_IMAGE) {
                target.src = DEFAULT_FALLBACK_IMAGE;
              }
            }}
          />

          {/* Subtle gradient vignette on image */}
          <div className="absolute inset-0 bg-linear-to-t from-stone-950 via-transparent to-transparent opacity-80" />

          {/* Sold out overlay */}
          {!item.isAvailable && (
            <div className="absolute inset-0 bg-stone-950/80 backdrop-blur-xs flex items-center justify-center">
              <span className="px-3 py-1 bg-rose-600/90 border border-rose-400/40 text-white font-bold text-xs uppercase tracking-wider rounded-lg shadow-lg">
                Sold Out Today
              </span>
            </div>
          )}

          {/* Prep time badge */}
          <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 bg-stone-950/80 text-stone-200 border border-white/10 backdrop-blur-md rounded-md text-[10px] font-medium flex items-center gap-1 shadow-sm">
            <Clock className="w-3 h-3 text-amber-400" />
            <span>~{item.prepTimeMinutes}m</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 space-y-2">
          {/* Unboxed clean dietary metadata */}
          <div className="flex items-center gap-2 text-[11px] font-medium">
            {item.dietary.slice(0, 2).map((tag, idx) => {
              const info = DIETARY_LABELS[tag] || { label: tag, color: 'text-stone-400' };
              return (
                <React.Fragment key={tag}>
                  {idx > 0 && <span className="text-stone-600">·</span>}
                  <span className={info.color}>{info.label}</span>
                </React.Fragment>
              );
            })}
          </div>

          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif font-bold text-base sm:text-lg text-white group-hover:text-amber-300 transition-colors leading-snug">
              {item.name}
            </h3>
            <span className="font-serif font-bold text-amber-400 text-base sm:text-lg shrink-0">
              {formatCurrency(item.price)}
            </span>
          </div>

          <p className="text-xs text-stone-400 line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        </div>
      </div>

      {/* Footer / Actions */}
      <div className="px-4 sm:px-5 pb-4 pt-2 flex items-center justify-between border-t border-white/[0.07] mt-auto">
        {item.calories ? (
          <span className="text-[11px] text-stone-400 font-medium flex items-center gap-1">
            <Flame className="w-3 h-3 text-amber-500" />
            <span>{item.calories} kcal</span>
          </span>
        ) : (
          <span className="text-[11px] text-stone-500">
            {hasOptions ? 'Customizable' : 'Ready to fire'}
          </span>
        )}

        {item.isAvailable ? (
          hasOptions ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSelectItem(item);
              }}
              className="px-3 py-1.5 bg-white/[0.06] hover:bg-amber-500 hover:text-stone-950 text-stone-200 border border-white/10 hover:border-amber-400 rounded-xl text-xs font-semibold transition-all flex items-center gap-1 shadow-sm active:scale-95"
            >
              <span>Customize</span>
              <Plus className="w-3 h-3" />
            </button>
          ) : (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onQuickAdd(item);
              }}
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-xl text-xs font-bold shadow-[0_0_12px_rgba(245,158,11,0.3)] transition-all flex items-center gap-1 active:scale-95"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Add</span>
            </button>
          )
        ) : (
          <span className="text-xs text-stone-500 italic font-medium">Unavailable</span>
        )}
      </div>
    </div>
  );
};
