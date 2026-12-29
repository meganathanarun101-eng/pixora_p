import React, { useState } from 'react';
import { Coffee, Frame, Gift, Heart, KeyRound, Lamp, Sparkles } from 'lucide-react';
import { Product } from '../types/pixora';

interface ProductArtworkProps {
  product: Product;
  className?: string;
}

export const ProductArtwork: React.FC<ProductArtworkProps> = ({ product, className = '' }) => {
  const [imgError, setImgError] = useState(false);

  if (product.image && !imgError) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-slate-100 dark:bg-[#131722] ${className}`}>
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      </div>
    );
  }

  switch (product.artworkVariant) {
    case 'matte-black-frame':
      return (
        <div className={`relative flex h-full w-full items-center justify-center bg-[#EAE7DF] dark:bg-[#181B24] p-6 ${className}`}>
          <div className="relative h-4/5 w-3/5 max-w-[170px] rounded-[2px] border-[10px] border-[#111318] bg-[#FAF8F4] p-4 shadow-[0_18px_36px_rgba(0,0,0,0.28)] transition-transform duration-500 group-hover:-translate-y-1">
            <div className="flex h-full w-full flex-col items-center justify-center border border-[#D4CFC4] bg-gradient-to-br from-[#F6F2EA] to-[#E7E0D3] p-3">
              <div className="h-14 w-14 rounded-full border border-[#B5A992] bg-gradient-to-tr from-[#CFC4B0] to-[#F4EFE6]" />
              <div className="mt-3 h-[1px] w-10 bg-[#B5A992]" />
              <div className="mt-2 h-1.5 w-14 rounded-full bg-[#C7BCA8]" />
            </div>
          </div>
          <span className="sr-only">{product.name}</span>
        </div>
      );

    case 'resin-keychain':
      return (
        <div className={`relative flex h-full w-full items-center justify-center bg-gradient-to-br from-[#FCE7F3] via-[#F3E8FF] to-[#E0E7FF] dark:from-[#261428] dark:via-[#1B1633] dark:to-[#121D33] p-6 ${className}`}>
          <div className="relative flex items-center gap-5 transition-transform duration-500 group-hover:scale-105">
            <div className="flex h-24 w-20 -rotate-6 flex-col items-center justify-center rounded-2xl border border-white/60 bg-gradient-to-br from-[#FF4B91]/85 via-[#EC4899]/65 to-[#FDE047]/45 shadow-xl backdrop-blur-md">
              <KeyRound className="h-5 w-5 text-white/90" />
              <span className="mt-1 font-display text-2xl font-bold text-white">A</span>
            </div>
            <div className="flex h-24 w-20 rotate-6 flex-col items-center justify-center rounded-2xl border border-white/60 bg-gradient-to-br from-[#8B5CF6]/85 via-[#6366F1]/70 to-[#FDE047]/45 shadow-xl backdrop-blur-md">
              <Heart className="h-5 w-5 text-white/90" />
              <span className="mt-1 font-display text-2xl font-bold text-white">K</span>
            </div>
          </div>
          <span className="sr-only">{product.name}</span>
        </div>
      );

    case 'ferrero-bouquet':
      return (
        <div className={`relative flex h-full w-full items-center justify-center bg-gradient-to-br from-[#3B1D1A] via-[#261313] to-[#140C0C] p-6 ${className}`}>
          <div className="relative flex flex-col items-center transition-transform duration-500 group-hover:-translate-y-1">
            <div className="grid grid-cols-3 gap-2 rounded-full bg-[#4A1C26]/70 p-4 shadow-2xl border border-[#F59E0B]/30">
              {Array.from({ length: 9 }).map((_, i) => (
                <div
                  key={i}
                  className="h-7 w-7 rounded-full border border-[#FDE047]/70 bg-[radial-gradient(circle_at_30%_30%,#FDE047,#B45309_65%,#451A03)] shadow-inner"
                />
              ))}
            </div>
            <div className="-mt-3 h-14 w-16 rounded-b-3xl bg-gradient-to-b from-[#7F1D1D] to-[#450A0A] border-x border-b border-[#F59E0B]/30" />
            <div className="-mt-11 h-2 w-10 rounded-full bg-[#F59E0B]" />
          </div>
          <span className="sr-only">{product.name}</span>
        </div>
      );

    case 'friends-mug':
      return (
        <div className={`relative flex h-full w-full items-center justify-center bg-gradient-to-br from-[#EEF2FF] via-[#E0E7FF] to-[#F5F3FF] dark:from-[#161B2E] dark:via-[#1E2238] dark:to-[#241B35] p-6 ${className}`}>
          <div className="relative flex items-center transition-transform duration-500 group-hover:scale-105">
            <div className="relative z-10 flex h-28 w-24 flex-col items-center justify-center rounded-b-2xl rounded-t-md bg-gradient-to-b from-white to-[#E2E8F0] shadow-xl border border-slate-200/80">
              <div className="h-14 w-16 rounded-md bg-gradient-to-tr from-[#6366F1] to-[#FF4B91] p-[2px]">
                <div className="flex h-full w-full items-center justify-center rounded-[4px] bg-white">
                  <Coffee className="h-6 w-6 text-[#6366F1]" />
                </div>
              </div>
              <div className="mt-2 h-1.5 w-10 rounded-full bg-slate-300" />
            </div>
            <div className="-ml-2 h-14 w-7 rounded-r-full border-[6px] border-l-0 border-white shadow-md" />
          </div>
          <span className="sr-only">{product.name}</span>
        </div>
      );

    case 'kids-superhero':
      return (
        <div className={`relative flex h-full w-full items-center justify-center bg-gradient-to-br from-[#DBEAFE] via-[#E0F2FE] to-[#FEF3C7] dark:from-[#0F213F] dark:via-[#162B4E] dark:to-[#2E2212] p-6 ${className}`}>
          <div className="relative h-4/5 w-3/5 max-w-[170px] rounded-xl border-[8px] border-[#2563EB] bg-[#F8FAFC] p-3 shadow-2xl transition-transform duration-500 group-hover:-rotate-1">
            <div className="flex h-full w-full flex-col items-center justify-center rounded-md bg-gradient-to-b from-[#38BDF8]/30 via-[#818CF8]/25 to-[#FDE047]/35">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#EF4444] to-[#F59E0B] shadow-lg">
                <Sparkles className="h-7 w-7 text-white" />
              </div>
              <div className="mt-3 h-2 w-16 rounded-full bg-[#2563EB]/40" />
            </div>
          </div>
          <span className="sr-only">{product.name}</span>
        </div>
      );

    case 'neon-lamp':
      return (
        <div className={`relative flex h-full w-full items-center justify-center bg-[#0F0B1A] p-6 ${className}`}>
          <div className="absolute h-36 w-36 rounded-full bg-[#FF4B91]/25 blur-2xl" />
          <div className="relative flex flex-col items-center transition-transform duration-500 group-hover:scale-105">
            <div className="flex h-28 w-24 items-center justify-center rounded-t-full border-2 border-[#FF4B91]/80 bg-gradient-to-b from-[#8B5CF6]/20 to-[#FF4B91]/25 shadow-[0_0_28px_rgba(255,75,145,0.45)] backdrop-blur-sm">
              <Lamp className="h-9 w-9 text-[#FDE6F0]" />
            </div>
            <div className="h-5 w-28 rounded-md bg-gradient-to-r from-[#6B4423] via-[#9C6644] to-[#6B4423] shadow-lg" />
          </div>
          <span className="sr-only">{product.name}</span>
        </div>
      );

    default:
      return (
        <div className={`relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#161A26] to-[#23293D] p-6 text-center ${className}`}>
          {product.category === 'Frames' ? (
            <Frame className="h-10 w-10 text-[#FF4B91]/80" />
          ) : (
            <Gift className="h-10 w-10 text-[#8B5CF6]/80" />
          )}
          <span className="mt-3 text-xs font-medium text-white/75 line-clamp-2">{product.name}</span>
        </div>
      );
  }
};
