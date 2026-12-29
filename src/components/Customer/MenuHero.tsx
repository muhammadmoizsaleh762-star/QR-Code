import React, { useState } from 'react';
import { Search, Sparkles, X, MapPin, Wifi, Phone, Clock, BellRing, Share2, Check, Camera } from 'lucide-react';
import { RESTAURANT_INFO } from '../../data/mockMenu';
import { DietaryTag } from '../../types/restaurant';

interface MenuHeroProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeDietary: string;
  onDietaryChange: (diet: string) => void;
  activeTableNumber: string;
  onOpenServiceModal: () => void;
  onOpenScanner: () => void;
}

const DIETARY_FILTERS: { id: string; label: string }[] = [
  { id: 'all', label: 'All Dishes' },
  { id: 'chef-special', label: '★ Chef’s Special' },
  { id: 'vegetarian', label: '🌿 Vegetarian' },
  { id: 'vegan', label: '🌱 Vegan' },
  { id: 'gluten-free', label: '🌾 Gluten-Free' },
  { id: 'halal', label: '✨ Halal' },
  { id: 'spicy', label: '🌶️ Spicy' },
];

export const MenuHero: React.FC<MenuHeroProps> = ({
  searchQuery,
  onSearchChange,
  activeDietary,
  onDietaryChange,
  activeTableNumber,
  onOpenServiceModal,
  onOpenScanner,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);

  const handleShareMenu = () => {
    if (typeof window === 'undefined') return;
    const base = window.location.origin;
    const publicUrl = `${base}/?table=${encodeURIComponent(activeTableNumber)}`;

    const onCopied = () => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(publicUrl).then(onCopied).catch(() => {
        fallbackCopyText(publicUrl);
        onCopied();
      });
    } else {
      fallbackCopyText(publicUrl);
      onCopied();
    }
  };

  const fallbackCopyText = (text: string) => {
    try {
      const el = document.createElement('textarea');
      el.value = text;
      el.style.position = 'fixed';
      el.style.left = '-9999px';
      document.body.appendChild(el);
      el.focus();
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    } catch {
      // ignore
    }
  };

  return (
    <div className="pt-6 pb-6 border-b border-white/[0.07] relative overflow-hidden">
      {/* Ambient Spatial Lighting Orb */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2" />
      <div className="absolute top-1/2 right-1/4 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Table & Quick Info Spatial Glass Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 spatial-glass rounded-2xl p-4 sm:p-5 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-linear-to-br from-amber-500/20 to-amber-600/10 border border-amber-400/30 flex items-center justify-center text-amber-400 font-serif font-black text-lg sm:text-xl shrink-0 shadow-[0_0_15px_rgba(245,158,11,0.2)]">
              #{activeTableNumber}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  {RESTAURANT_INFO.name} • Table {activeTableNumber}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0">
                  Instant Table Service
                </span>
              </div>
              <p className="text-xs text-stone-400 line-clamp-1 sm:line-clamp-none mt-0.5">
                Fresh sizzling Karahi, Charcoal BBQ, Paratha Rolls & Biryani — customize & order directly from your table.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-between sm:justify-end shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/[0.08]">
            <button
              onClick={onOpenScanner}
              className="flex items-center gap-1.5 px-3 py-2 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 rounded-xl text-xs font-semibold transition-all border border-amber-500/30 shadow-[0_0_12px_rgba(245,158,11,0.15)] active:scale-98"
              title="Scan Table QR Code Stand"
              aria-label="Scan Table QR Code"
            >
              <Camera className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Scan QR</span>
            </button>

            <button
              onClick={handleShareMenu}
              className="flex items-center gap-1.5 px-3 py-2 bg-white/[0.06] hover:bg-white/[0.12] text-stone-200 rounded-xl text-xs font-semibold transition-all border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] active:scale-98"
              title="Copy table menu link"
              aria-label="Share Table Menu Link"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="text-emerald-300 font-bold">Link Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Share Menu</span>
                </>
              )}
            </button>

            <button
              onClick={onOpenServiceModal}
              className="flex items-center gap-1.5 px-3 py-2 bg-white/[0.06] hover:bg-white/[0.12] text-stone-200 rounded-xl text-xs font-semibold transition-all border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] active:scale-98"
            >
              <BellRing className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Call Waiter</span>
            </button>

            <div className="hidden lg:flex items-center gap-4 text-xs text-stone-400 border-l border-white/10 pl-4">
              <span className="flex items-center gap-1.5" title="Complimentary Guest Wi-Fi">
                <Wifi className="w-3.5 h-3.5 text-stone-500" />
                <span>Wi-Fi: <strong className="text-stone-200">{RESTAURANT_INFO.wifi}</strong></span>
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-stone-500" />
                <span>{RESTAURANT_INFO.hours}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Spatial Search Bar & Dietary Filter Pills */}
        <div className="space-y-3.5">
          <div className="relative max-w-xl">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search Mirchi 360 menu (e.g. karahi, malai boti, mayo roll, biryani)..."
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-white/[0.04] backdrop-blur-md rounded-xl border border-white/10 focus:outline-hidden focus:ring-2 focus:ring-amber-500/30 focus:border-amber-400 transition-all text-white placeholder:text-stone-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white p-0.5"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Dietary Filters: Spatial Segmented Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {DIETARY_FILTERS.map((filter) => {
              const active = activeDietary === filter.id;
              return (
                <button
                  key={filter.id}
                  onClick={() => onDietaryChange(filter.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                    active
                      ? 'bg-amber-500 text-stone-950 border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.35)]'
                      : 'bg-white/[0.04] text-stone-300 border-white/10 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
