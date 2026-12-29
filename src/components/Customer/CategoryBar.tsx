import React from 'react';
import { Utensils, Soup, Flame, Pizza, Wine, IceCream, Beef, Sandwich, CookingPot, Coffee } from 'lucide-react';
import { MENU_CATEGORIES } from '../../data/mockMenu';

interface CategoryBarProps {
  selectedCategory: string;
  onSelectCategory: (id: string) => void;
}

const ICONS_MAP: Record<string, React.ReactNode> = {
  Utensils: <Utensils className="w-4 h-4" />,
  Soup: <Soup className="w-4 h-4" />,
  Flame: <Flame className="w-4 h-4" />,
  Beef: <Beef className="w-4 h-4" />,
  Sandwich: <Sandwich className="w-4 h-4" />,
  CookingPot: <CookingPot className="w-4 h-4" />,
  Pizza: <Pizza className="w-4 h-4" />,
  Coffee: <Coffee className="w-4 h-4" />,
  Wine: <Wine className="w-4 h-4" />,
  IceCream: <IceCream className="w-4 h-4" />,
};

export const CategoryBar: React.FC<CategoryBarProps> = ({
  selectedCategory,
  onSelectCategory,
}) => {
  return (
    <div className="sticky top-16 sm:top-20 z-30 bg-stone-950/70 backdrop-blur-xl border-b border-white/[0.08] py-2.5 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {MENU_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all border ${
                  isSelected
                    ? 'bg-amber-500 text-stone-950 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.35)]'
                    : 'bg-white/[0.04] text-stone-300 border-white/10 hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                <span className={isSelected ? 'text-stone-950' : 'text-stone-400'}>
                  {ICONS_MAP[cat.icon] || <Utensils className="w-4 h-4" />}
                </span>
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
