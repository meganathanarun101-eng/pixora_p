import React, { useMemo, useState } from 'react';
import { Palette, ShoppingBag, Upload } from 'lucide-react';
import { formatInr, useT } from '../i18n/translations';
import { AuthSession, Language, Product } from '../types/pixora';
import { ProductArtwork } from './ProductArtwork';

interface WallDetectorViewProps {
  products: Product[];
  session: AuthSession;
  lang: Language;
  onOrderProduct: (product: Product) => Promise<void>;
}

interface WallAnalysis {
  hex: string;
  brightness: number;
  label: 'Light / Cream Wall' | 'Neutral / Pastel Wall' | 'Dark / Grey Wall';
  recommendedTones: string[];
  advice: string;
}

const FRAME_STYLES = [
  { id: 'gold', name: 'Royal Gold Teak', borderClass: 'border-[#C89B3C]', outerGlow: 'shadow-[0_18px_38px_rgba(0,0,0,0.42)]', innerBg: 'bg-[#FAF6EF]' },
  { id: 'black', name: 'Matte Black Oak', borderClass: 'border-[#111318]', outerGlow: 'shadow-[0_18px_38px_rgba(0,0,0,0.5)]', innerBg: 'bg-[#FFFFFF]' },
  { id: 'walnut', name: 'Walnut Infinity LED', borderClass: 'border-[#5C3A21]', outerGlow: 'shadow-[0_0_28px_rgba(253,224,71,0.48)]', innerBg: 'bg-[#1D1E24]' },
  { id: 'brass', name: 'Brushed Brass Slim', borderClass: 'border-[#D4AF37]', outerGlow: 'shadow-[0_14px_30px_rgba(0,0,0,0.35)]', innerBg: 'bg-[#F8FAFC]' },
];

export const WallDetectorView: React.FC<WallDetectorViewProps> = ({
  products,
  session,
  lang,
  onOrderProduct,
}) => {
  const t = useT(lang);
  const [wallImage, setWallImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<WallAnalysis | null>(null);
  const [selectedFrameId, setSelectedFrameId] = useState<string>('gold');

  const analyzeFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result);
      setWallImage(src);

      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, 64, 64);
        const data = ctx.getImageData(0, 0, 64, 64).data;

        let rSum = 0, gSum = 0, bSum = 0, count = 0;
        for (let i = 0; i < data.length; i += 4) {
          rSum += data[i];
          gSum += data[i + 1];
          bSum += data[i + 2];
          count += 1;
        }
        const r = Math.round(rSum / count);
        const g = Math.round(gSum / count);
        const b = Math.round(bSum / count);
        const hex = `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
        const brightness = Math.round(0.299 * r + 0.587 * g + 0.114 * b);

        let result: WallAnalysis;
        if (brightness >= 175) {
          result = {
            hex,
            brightness,
            label: 'Light / Cream Wall',
            recommendedTones: ['Cream / White', 'White / Blue', 'Any'],
            advice:
              'Rich Royal Gold Teak, deep sapphire resin clocks, and slim matte black borders create crisp gallery contrast on bright walls.',
          };
          setSelectedFrameId('gold');
        } else if (brightness >= 100) {
          result = {
            hex,
            brightness,
            label: 'Neutral / Pastel Wall',
            recommendedTones: ['Pastel / Yellow', 'Cream / White', 'Any'],
            advice:
              'Minimalist Black Matte profiles and fine-art graphite sketches anchor pastel and warm-toned interiors effortlessly.',
          };
          setSelectedFrameId('black');
        } else {
          result = {
            hex,
            brightness,
            label: 'Dark / Grey Wall',
            recommendedTones: ['Dark / Grey', 'White / Blue', 'Any'],
            advice:
              'Warm edge-lit LED Infinity frames, brushed brass mouldings, and neon acrylic lamps glow dramatically against dark walls.',
          };
          setSelectedFrameId('walnut');
        }
        setAnalysis(result);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const matchedProducts = useMemo(() => {
    if (!analysis) {
      return products.filter((p) => p.category === 'Frames' || p.category === 'Resin Arts').slice(0, 4);
    }
    const exact = products.filter((p) => analysis.recommendedTones.includes(p.wallColor));
    return (exact.length > 0 ? exact : products).slice(0, 4);
  }, [analysis, products]);

  const activeFrameStyle = FRAME_STYLES.find((f) => f.id === selectedFrameId) || FRAME_STYLES[0];

  return (
    <div className="space-y-7 pixora-enter">
      <div>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">{t.wallTitle}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-[#9AA3B2]">{t.wallSubtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Upload + Live Overlay Mockup */}
        <div className="lg:col-span-7 space-y-4">
          <div className="pixora-card overflow-hidden rounded-3xl p-4 sm:p-5">
            {wallImage ? (
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-slate-900">
                <img
                  src={wallImage}
                  alt="Uploaded room wall preview"
                  className="h-full w-full object-cover"
                />
                {/* Live Superimposed Frame Mockup */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-8">
                  <div
                    className={`relative aspect-[3/4] h-[58%] rounded-[3px] border-[12px] sm:border-[16px] ${activeFrameStyle.borderClass} ${activeFrameStyle.outerGlow} ${activeFrameStyle.innerBg} p-3 transition-all duration-300`}
                  >
                    <div className="flex h-full w-full flex-col items-center justify-center border border-slate-300/60 bg-gradient-to-br from-rose-200/30 via-violet-200/20 to-amber-100/30 p-3 text-center">
                      <Palette className="h-6 w-6 text-slate-500/80" />
                      <span className="mt-2 font-display text-xs font-semibold text-slate-700">
                        {activeFrameStyle.name}
                      </span>
                      <span className="mt-0.5 text-[10px] text-slate-500">12 × 18 in preview</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <label className="flex aspect-[4/3] w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 dark:border-white/15 bg-slate-50/70 dark:bg-white/[0.02] p-8 text-center transition-colors hover:border-[#E11D48] dark:hover:border-[#FF4B91]">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl pixora-gradient text-white shadow-lg">
                  <Upload className="h-6 w-6" />
                </div>
                <p className="mt-4 font-display text-lg font-semibold">{t.uploadWall}</p>
                <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-[#9AA3B2]">
                  Snap or drop a well-lit photo of your living room or bedroom wall. Analyzed privately on your device.
                </p>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) analyzeFile(file);
                  }}
                />
              </label>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {FRAME_STYLES.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setSelectedFrameId(style.id)}
                    className={`h-9 rounded-xl px-3 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                      selectedFrameId === style.id
                        ? 'pixora-gradient text-white shadow-sm'
                        : 'border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {style.name}
                  </button>
                ))}
              </div>

              {wallImage && (
                <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/10 px-3 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-white/10">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Replace Wall</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) analyzeFile(file);
                    }}
                  />
                </label>
              )}
            </div>
          </div>
        </div>

        {/* Detected Tone & Recommendations */}
        <div className="lg:col-span-5 space-y-5">
          <div className="pixora-card rounded-3xl p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-[#9AA3B2]">{t.detectedTone}</p>
            {analysis ? (
              <div className="mt-3">
                <div className="flex items-center gap-4">
                  <div
                    className="h-14 w-14 shrink-0 rounded-2xl border border-slate-300/60 dark:border-white/15 shadow-inner"
                    style={{ backgroundColor: analysis.hex }}
                  />
                  <div>
                    <h2 className="font-display text-xl font-bold">{analysis.label}</h2>
                    <p className="text-xs text-slate-500 dark:text-[#9AA3B2] tabular-nums">
                      Dominant swatch: {analysis.hex} · Luminance {analysis.brightness}/255
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-[#9AA3B2]">
                  {analysis.advice}
                </p>
              </div>
            ) : (
              <p className="mt-2 text-sm text-slate-500 dark:text-[#9AA3B2]">
                Upload a wall photo to reveal its dominant hex swatch, brightness score, and best frame pairing. Showing curated favorites below.
              </p>
            )}
          </div>

          <div className="space-y-3">
            <h2 className="font-display text-lg font-semibold">{t.matchedFrames}</h2>
            <div className="space-y-3">
              {matchedProducts.map((product) => {
                const displayPrice = session.isVip ? Math.round(product.price * 0.85) : product.price;
                return (
                  <div
                    key={product.id}
                    className="pixora-card flex items-center gap-3.5 rounded-2xl p-3"
                  >
                    <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl">
                      <ProductArtwork product={product} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold truncate">{product.name}</p>
                      <p className="text-xs text-slate-500 dark:text-[#9AA3B2] truncate">
                        {product.shop} · {product.wallColor}
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-[#E11D48] dark:text-[#FF4B91] tabular-nums">
                        {formatInr(displayPrice)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOrderProduct(product)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl pixora-gradient px-3.5 text-xs font-semibold text-white whitespace-nowrap shrink-0"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>{t.orderNow}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
