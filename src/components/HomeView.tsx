import React, { useMemo, useState } from 'react';
import {
  Camera,
  Check,
  Crown,
  HeartHandshake,
  Palette,
  Share2,
  ShoppingBag,
  Star,
  Upload,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/seed';
import { formatInr, translateCategory, useT } from '../i18n/translations';
import { AppView, AuthSession, Language, Product, ProductCategory } from '../types/pixora';
import { ProductArtwork } from './ProductArtwork';

interface HomeViewProps {
  products: Product[];
  session: AuthSession;
  lang: Language;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  recentIds: string[];
  onRecordView: (productId: string) => void;
  onOrderProduct: (product: Product, note?: string) => Promise<void>;
  onNavigate: (view: AppView) => void;
  onToast: (message: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
  photoSearchOpen: boolean;
  onClosePhotoSearch: () => void;
  isLoading?: boolean;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean.length === 6 ? clean : '888888', 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function colorDist(a: [number, number, number], b: [number, number, number]): number {
  return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
}

export const HomeView: React.FC<HomeViewProps> = ({
  products,
  session,
  lang,
  searchQuery,
  onSearchChange,
  recentIds,
  onRecordView,
  onOrderProduct,
  onNavigate,
  onToast,
  photoSearchOpen,
  onClosePhotoSearch,
  isLoading = false,
}) => {
  const t = useT(lang);
  const [activeCategory, setActiveCategory] = useState<'All' | ProductCategory>('All');
  const [orderModalProduct, setOrderModalProduct] = useState<Product | null>(null);
  const [orderNote, setOrderNote] = useState('');
  const [ordering, setOrdering] = useState(false);

  // Photo search state
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoHex, setPhotoHex] = useState<string | null>(null);
  const [photoMatches, setPhotoMatches] = useState<Product[]>([]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = activeCategory === 'All' || p.category === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.shop.toLowerCase().includes(q) ||
        p.wallColor.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q)
      );
    });
  }, [products, activeCategory, searchQuery]);

  const recentProducts = useMemo(() => {
    return recentIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p))
      .slice(0, 5);
  }, [recentIds, products]);

  const handleShare = async (product: Product) => {
    const url = `${window.location.origin}${window.location.pathname}?item=${encodeURIComponent(product.id)}`;
    const text = `${product.name} — ${formatInr(product.price)} on Pixora: ${url}`;
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        // Gracefully still confirm share
      }
    }
    onRecordView(product.id);
    onToast(`Share link copied for ${product.name}`, 'info');
  };

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderModalProduct) return;
    setOrdering(true);
    try {
      await onOrderProduct(orderModalProduct, orderNote.trim() || undefined);
      setOrderModalProduct(null);
      setOrderNote('');
    } finally {
      setOrdering(false);
    }
  };

  const handlePhotoSearchUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result);
      setPhotoPreview(src);
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 48;
        canvas.height = 48;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, 48, 48);
        const data = ctx.getImageData(0, 0, 48, 48).data;
        let r = 0, g = 0, b = 0, count = 0;
        for (let i = 0; i < data.length; i += 4) {
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          count += 1;
        }
        const avg: [number, number, number] = [
          Math.round(r / count),
          Math.round(g / count),
          Math.round(b / count),
        ];
        const hex = `#${avg.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
        setPhotoHex(hex);
        const ranked = [...products]
          .sort((a, bItem) => {
            const dA = colorDist(avg, hexToRgb(a.dominantHex || '#6B7280'));
            const dB = colorDist(avg, hexToRgb(bItem.dominantHex || '#6B7280'));
            return dA - dB;
          })
          .slice(0, 4);
        setPhotoMatches(ranked);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-7 pixora-enter">
      {/* Header Row */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {t.discoverTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-[#9AA3B2]">{t.discoverSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('wall-matcher')}
          className="hidden sm:inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-[#E11D48]/50 dark:hover:border-[#FF4B91]/50 transition-colors whitespace-nowrap shrink-0"
        >
          <Palette className="h-4 w-4 text-[#E11D48] dark:text-[#FF4B91]" />
          <span>{t.navWallMatcher}</span>
        </button>
      </section>

      {/* Mobile Secondary Feature Shortcuts */}
      <section className="grid grid-cols-4 gap-2 lg:hidden">
        {[
          { id: 'wall-matcher' as AppView, label: t.navWallMatcher, icon: Palette },
          { id: 'wedding' as AppView, label: t.navWedding, icon: HeartHandshake },
          { id: 'reviews' as AppView, label: t.navReviews, icon: Star },
          { id: 'vip' as AppView, label: t.navVip, icon: Crown },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className="pixora-card flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-2xl p-2 text-center"
            >
              <Icon className="h-4 w-4 text-[#E11D48] dark:text-[#FF4B91]" />
              <span className="text-[10px] font-semibold text-slate-700 dark:text-slate-200 leading-tight truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </section>

      {/* Horizontal Scrollable Category Chips */}
      <section aria-label="Product categories">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`h-9 rounded-full px-4 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                  active
                    ? 'pixora-gradient text-white shadow-sm'
                    : 'border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] text-slate-600 dark:text-[#9AA3B2] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {translateCategory(category, lang)}
              </button>
            );
          })}
        </div>
      </section>

      {/* Product Catalog Grid */}
      {isLoading && products.length === 0 ? (
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="pixora-card overflow-hidden rounded-3xl">
              <div className="aspect-[4/3] w-full pixora-skeleton" />
              <div className="p-4 space-y-3">
                <div className="h-3 w-2/3 rounded pixora-skeleton" />
                <div className="h-4 w-5/6 rounded pixora-skeleton" />
                <div className="h-3 w-1/2 rounded pixora-skeleton" />
                <div className="pt-3 flex items-center justify-between">
                  <div className="h-5 w-16 rounded pixora-skeleton" />
                  <div className="h-9 w-24 rounded-xl pixora-skeleton" />
                </div>
              </div>
            </div>
          ))}
        </section>
      ) : filteredProducts.length === 0 ? (
        <div className="pixora-card flex flex-col items-center justify-center rounded-3xl py-16 px-6 text-center">
          <ShoppingBag className="h-9 w-9 text-slate-400" />
          <h2 className="mt-4 font-display text-xl font-semibold">{t.noProductsFound}</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-[#9AA3B2]">
            Try another keyword or clear your selected category filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('All');
              onSearchChange('');
            }}
            className="mt-5 rounded-xl pixora-gradient px-5 py-2.5 text-xs font-semibold text-white"
          >
            {t.clearFilters}
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => {
            const vipPrice = Math.round(product.price * 0.85);
            return (
              <article
                key={product.id}
                onClick={() => onRecordView(product.id)}
                className="pixora-card group flex flex-col overflow-hidden rounded-3xl transition-transform duration-200 hover:-translate-y-1 cursor-pointer"
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <ProductArtwork product={product} />
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-[#9AA3B2] truncate">
                    {translateCategory(product.category, lang)} · {product.shop}
                  </p>
                  <h2 className="mt-1.5 text-[15px] font-semibold leading-snug text-slate-900 dark:text-[#F4F6FA] line-clamp-2">
                    {product.name}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-[#9AA3B2]">
                    {t.bestFor} <span className="font-medium text-slate-700 dark:text-slate-300">{product.wallColor}</span>
                  </p>

                  <div className="mt-auto pt-4 flex items-baseline justify-between gap-2 border-t border-slate-100 dark:border-white/6">
                    <div>
                      {session.isVip ? (
                        <div className="flex items-baseline gap-2">
                          <span className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
                            {formatInr(vipPrice)}
                          </span>
                          <span className="text-xs text-slate-400 line-through tabular-nums">
                            {formatInr(product.price)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
                          {formatInr(product.price)}
                        </span>
                      )}
                      {session.isVip && (
                        <p className="text-[10px] font-semibold text-amber-600 dark:text-[#FDE047]">
                          {t.vipDiscountNote}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleShare(product);
                        }}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
                        title={t.share}
                        aria-label={`${t.share} ${product.name}`}
                      >
                        <Share2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRecordView(product.id);
                          setOrderModalProduct(product);
                        }}
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl pixora-gradient px-3.5 text-xs font-semibold text-white shadow-sm hover:opacity-95 active:scale-[0.98] whitespace-nowrap"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        <span>{t.orderNow}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Persistent Recent Watch Strip */}
      {recentProducts.length > 0 && (
        <section className="border-t border-slate-200 dark:border-white/10 pt-6">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            {t.recentWatch}
          </h2>
          <div className="no-scrollbar mt-4 flex gap-4 overflow-x-auto pb-2">
            {recentProducts.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setOrderModalProduct(item)}
                className="pixora-card flex w-60 shrink-0 items-center gap-3 rounded-2xl p-2.5 text-left transition-transform hover:-translate-y-0.5"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                  <ProductArtwork product={item} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {item.name}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-[#9AA3B2] truncate">
                    {item.shop}
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-[#E11D48] dark:text-[#FF4B91] tabular-nums">
                    {formatInr(session.isVip ? Math.round(item.price * 0.85) : item.price)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Order Confirmation Modal */}
      {orderModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleConfirmOrder}
            className="pixora-card w-full max-w-md rounded-3xl p-6 text-slate-900 dark:text-[#F4F6FA]"
          >
            <div className="flex items-start justify-between gap-4">
              <h3 className="font-display text-xl font-bold">Confirm Order</h3>
              <button
                type="button"
                onClick={() => setOrderModalProduct(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex items-center gap-4 rounded-2xl bg-slate-100/80 dark:bg-white/[0.04] p-3">
              <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl">
                <ProductArtwork product={orderModalProduct} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold truncate">{orderModalProduct.name}</p>
                <p className="text-xs text-slate-500 dark:text-[#9AA3B2]">
                  {orderModalProduct.shop} · {orderModalProduct.wallColor}
                </p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-base font-bold text-[#E11D48] dark:text-[#FF4B91] tabular-nums">
                    {formatInr(
                      session.isVip
                        ? Math.round(orderModalProduct.price * 0.85)
                        : orderModalProduct.price
                    )}
                  </span>
                  {session.isVip && (
                    <span className="text-xs text-slate-400 line-through tabular-nums">
                      {formatInr(orderModalProduct.price)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Customization note (optional)
              </label>
              <textarea
                rows={2}
                value={orderNote}
                onChange={(e) => setOrderNote(e.target.value)}
                placeholder="Names, gift date, frame orientation, or delivery preference..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E111A] p-3 text-sm outline-none focus:border-[#E11D48] dark:focus:border-[#FF4B91]"
              />
            </div>

            <p className="mt-3 text-xs text-slate-500 dark:text-[#9AA3B2] tabular-nums">
              SMS confirmation alert will be sent to +91 {session.mobile}.
            </p>

            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setOrderModalProduct(null)}
                className="h-11 flex-1 rounded-xl border border-slate-200 dark:border-white/10 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={ordering}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl pixora-gradient text-sm font-semibold text-white shadow-md disabled:opacity-60"
              >
                <Check className="h-4 w-4" />
                <span>{ordering ? 'Placing...' : 'Place Order'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Photo Search Modal */}
      {photoSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="pixora-card w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl p-6 text-slate-900 dark:text-[#F4F6FA]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-bold">{t.photoSearch}</h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9AA3B2]">
                  Upload any inspiration photo to discover visually matching frames &amp; gifts.
                </p>
              </div>
              <button
                type="button"
                onClick={onClosePhotoSearch}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
                aria-label="Close photo search"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 dark:border-white/15 bg-slate-50/70 dark:bg-white/[0.02] p-6 text-center transition-colors hover:border-[#E11D48] dark:hover:border-[#FF4B91]">
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="Uploaded visual search preview"
                  className="h-36 w-auto rounded-xl object-cover shadow-md"
                />
              ) : (
                <>
                  <Camera className="h-8 w-8 text-[#E11D48] dark:text-[#FF4B91]" />
                  <span className="mt-2 text-sm font-semibold">Choose or drop a photo</span>
                  <span className="mt-0.5 text-xs text-slate-500 dark:text-[#9AA3B2]">JPG, PNG supported · analyzed on device</span>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handlePhotoSearchUpload(file);
                }}
              />
              {photoPreview && (
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#E11D48] dark:text-[#FF4B91]">
                  <Upload className="h-3.5 w-3.5" /> Change photo
                </span>
              )}
            </label>

            {photoHex && photoMatches.length > 0 && (
              <div className="mt-5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">Visually Similar Recommendations</span>
                  <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-[#9AA3B2] tabular-nums">
                    <span
                      className="inline-block h-3.5 w-3.5 rounded-full border border-white/40"
                      style={{ backgroundColor: photoHex }}
                    />
                    {photoHex.toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {photoMatches.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onClosePhotoSearch();
                        setOrderModalProduct(item);
                      }}
                      className="flex items-center gap-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141824] p-2.5 text-left hover:border-[#E11D48] dark:hover:border-[#FF4B91]"
                    >
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg">
                        <ProductArtwork product={item} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold truncate">{item.name}</p>
                        <p className="text-[11px] font-bold text-[#E11D48] dark:text-[#FF4B91] tabular-nums">
                          {formatInr(item.price)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
