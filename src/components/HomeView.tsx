import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Search,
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
  onAddToBag: (product: Product) => void;
  onShareProduct: (product: Product) => void;
  onNavigate: (view: AppView) => void;
  photoSearchOpen: boolean;
  onOpenPhotoSearch: () => void;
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

function getRatingForProduct(id: string): string {
  const ratings = ['4.9', '4.8', '4.7', '4.9', '4.6', '4.8', '4.7', '4.9', '4.8', '4.7', '4.8'];
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash += id.charCodeAt(i);
  return ratings[hash % ratings.length];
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
  onAddToBag,
  onShareProduct,
  onNavigate,
  photoSearchOpen,
  onOpenPhotoSearch,
  onClosePhotoSearch,
  isLoading = false,
}) => {
  const t = useT(lang);
  const [activeCategory, setActiveCategory] = useState<'All' | ProductCategory>('All');
  const [orderModalProduct, setOrderModalProduct] = useState<Product | null>(null);
  const [orderNote, setOrderNote] = useState('');
  const [ordering, setOrdering] = useState(false);
  const deepLinkHandled = useRef(false);

  // Open shared ?product=<id> (or ?item=<id>) automatically once catalog loads
  useEffect(() => {
    if (deepLinkHandled.current || products.length === 0) return;
    try {
      const params = new URLSearchParams(window.location.search);
      const targetId = params.get('product') || params.get('item');
      if (!targetId) return;
      const match = products.find((p) => p.id === targetId);
      if (match) {
        deepLinkHandled.current = true;
        setOrderModalProduct(match);
        onRecordView(match.id);
      }
    } catch {
      // Ignore malformed URL query
    }
  }, [products, onRecordView]);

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
        translateCategory(p.category, 'en').toLowerCase().includes(q) ||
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

  const handleShare = (product: Product) => {
    onRecordView(product.id);
    onShareProduct(product);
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
        if (count === 0) return;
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
    <div className="space-y-8 pixora-enter">
      {/* Compact Editorial Hero & Search Row */}
      <section className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-xl">
          <h1
            className="font-display text-3xl font-semibold tracking-tight text-p-text sm:text-4xl lg:text-[2.65rem] leading-[1.12]"
            style={{ textWrap: 'balance' }}
          >
            {t.discoverTitle}
          </h1>
          <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-p-muted">
            {t.discoverSubtitle}
          </p>
        </div>

        {/* Sleek Search Bar + Camera / Photo Search Square Button */}
        <div className="flex w-full items-center gap-2.5 lg:w-auto lg:min-w-[390px]">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-p-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="h-11 w-full rounded-[10px] border border-p-border bg-white dark:bg-p-surface pl-10 pr-4 text-sm text-p-text outline-none transition-colors placeholder:text-p-muted/80 dark:placeholder:text-p-muted/70 focus:border-p-accent"
            />
          </div>
          <button
            type="button"
            onClick={onOpenPhotoSearch}
            title={t.photoSearch}
            aria-label={t.photoSearch}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-p-border bg-white dark:bg-p-surface text-p-muted transition-colors hover:border-p-accent hover:text-p-accent dark:hover:text-p-accent-soft"
          >
            <Camera className="h-[18px] w-[18px]" />
          </button>
        </div>
      </section>

      {/* Horizontal Minimal Category Pill Bar */}
      <section aria-label="Product categories" className="border-b border-p-border pb-4">
        <div className="no-scrollbar flex items-center gap-1.5 sm:gap-2 overflow-x-auto">
          {CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`h-8 rounded-full px-4 text-xs sm:text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-p-accent text-white'
                    : 'text-p-muted hover:text-p-text'
                }`}
              >
                {translateCategory(category, lang)}
              </button>
            );
          })}
        </div>
      </section>

      {/* Minimal Borderless Editorial Product Grid (3-Col Desktop / 2-Col Tablet / 1-Col Mobile) */}
      {isLoading && products.length === 0 ? (
        <section className="grid grid-cols-1 gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="space-y-3">
              <div className="aspect-[4/3] w-full rounded-[12px] pixora-skeleton" />
              <div className="flex justify-between">
                <div className="h-3 w-20 rounded pixora-skeleton" />
                <div className="h-3 w-10 rounded pixora-skeleton" />
              </div>
              <div className="h-5 w-4/5 rounded pixora-skeleton" />
              <div className="h-3 w-1/2 rounded pixora-skeleton" />
              <div className="pt-2 flex justify-between items-center">
                <div className="h-5 w-16 rounded pixora-skeleton" />
                <div className="h-8 w-28 rounded-full pixora-skeleton" />
              </div>
            </div>
          ))}
        </section>
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-[12px] border border-p-border bg-white dark:bg-p-surface flex flex-col items-center justify-center py-20 px-6 text-center">
          <ShoppingBag className="h-8 w-8 text-p-muted" />
          <h2 className="mt-4 font-display text-xl font-semibold">{t.noProductsFound}</h2>
          <p className="mt-1 text-sm text-p-muted">
            Try another keyword or clear your selected category filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('All');
              onSearchChange('');
            }}
            className="mt-5 rounded-full bg-p-accent hover:bg-p-accent-hover px-5 py-2 text-xs font-medium text-white transition-colors"
          >
            {t.clearFilters}
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-x-7 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => {
            const vipPrice = Math.round(product.price * 0.85);
            const rating = getRatingForProduct(product.id);
            return (
              <article
                key={product.id}
                onClick={() => onRecordView(product.id)}
                className="group flex flex-col cursor-pointer"
              >
                {/* Top: Sharp-rounded 12px lifestyle studio photograph */}
                <div className="aspect-[4/3] w-full overflow-hidden rounded-[12px] bg-[#EAE6DC] dark:bg-p-surface">
                  <ProductArtwork product={product} />
                </div>

                {/* Meta Row */}
                <div className="mt-3.5 flex items-center justify-between gap-2 text-xs">
                  <span className="text-p-muted">
                    {translateCategory(product.category, lang)}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-p-text tabular-nums">
                    <Star className="h-3.5 w-3.5 fill-[#EAB308] text-[#EAB308]" />
                    {rating}
                  </span>
                </div>

                {/* Title & Maker */}
                <h2 className="mt-1.5 text-[16px] font-semibold leading-snug text-p-text line-clamp-1 group-hover:text-p-accent dark:group-hover:text-p-accent-soft transition-colors">
                  {product.name}
                </h2>
                <p className="mt-0.5 text-xs text-p-muted truncate">
                  {product.shop} · Customisable
                </p>

                {/* Bottom Action Row */}
                <div className="mt-4 flex items-center justify-between gap-3 pt-1">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span className="text-[16px] font-semibold text-p-text tabular-nums">
                      {formatInr(session.isVip ? vipPrice : product.price)}
                    </span>
                    {session.isVip && (
                      <span className="text-xs text-p-muted line-through tabular-nums">
                        {formatInr(product.price)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleShare(product);
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-p-muted hover:text-p-text hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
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
                      className="inline-flex h-8 items-center justify-center rounded-full bg-p-accent hover:bg-p-accent-hover px-4 text-xs font-medium text-white transition-colors whitespace-nowrap"
                    >
                      {t.orderNow}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRecordView(product.id);
                        onAddToBag(product);
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-p-border bg-transparent text-p-muted hover:border-p-accent hover:text-p-accent dark:hover:text-p-accent-soft transition-colors"
                      title="Add to Bag"
                      aria-label={`Add ${product.name} to bag`}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Subtle Secondary Strip: Quick Studio Links + Recently Viewed */}
      {recentProducts.length > 0 && (
        <section className="border-t border-p-border pt-8">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-xl font-semibold text-p-text">
              {t.recentWatch}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('wall-matcher')}
              className="text-xs font-medium text-p-accent dark:text-p-accent-soft hover:underline whitespace-nowrap"
            >
              Try AI Wall Frame Matcher →
            </button>
          </div>
          <div className="no-scrollbar mt-5 flex gap-5 overflow-x-auto pb-2">
            {recentProducts.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setOrderModalProduct(item)}
                className="group flex w-64 shrink-0 items-center gap-3.5 text-left"
              >
                <div className="h-14 w-16 shrink-0 overflow-hidden rounded-[10px]">
                  <ProductArtwork product={item} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-p-text truncate group-hover:text-p-accent dark:group-hover:text-p-accent-soft">
                    {item.name}
                  </p>
                  <p className="text-xs text-p-muted truncate">
                    {item.shop}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold tabular-nums">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]">
          <form
            onSubmit={handleConfirmOrder}
            className="pixora-card w-full max-w-md rounded-2xl p-6 text-p-text"
          >
            <div className="flex items-start justify-between gap-4">
              <h3 className="font-display text-xl font-semibold">Confirm Order</h3>
              <button
                type="button"
                onClick={() => setOrderModalProduct(null)}
                className="rounded-lg p-1 text-p-muted hover:bg-black/5 dark:hover:bg-white/5"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex items-center gap-4 border-y border-p-border py-4">
              <div className="h-16 w-20 shrink-0 overflow-hidden rounded-[10px]">
                <ProductArtwork product={orderModalProduct} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold truncate">{orderModalProduct.name}</p>
                <p className="text-xs text-p-muted">
                  {orderModalProduct.shop} · {orderModalProduct.wallColor}
                </p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-base font-semibold text-p-accent dark:text-p-accent-soft tabular-nums">
                    {formatInr(
                      session.isVip
                        ? Math.round(orderModalProduct.price * 0.85)
                        : orderModalProduct.price
                    )}
                  </span>
                  {session.isVip && (
                    <span className="text-xs text-p-muted line-through tabular-nums">
                      {formatInr(orderModalProduct.price)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-medium text-p-muted">
                Customisation note (optional)
              </label>
              <textarea
                rows={2}
                value={orderNote}
                onChange={(e) => setOrderNote(e.target.value)}
                placeholder="Names, gift date, frame orientation, or delivery preference..."
                className="mt-1.5 w-full rounded-[10px] border border-p-border bg-p-bg p-3 text-sm outline-none focus:border-p-accent"
              />
            </div>

            <p className="mt-3 text-xs text-p-muted tabular-nums">
              SMS confirmation alert will be sent to +91 {session.mobile}.
            </p>

            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setOrderModalProduct(null)}
                className="h-10 flex-1 rounded-full border border-p-border text-xs font-medium hover:bg-black/5 dark:hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={ordering}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-p-accent hover:bg-p-accent-hover text-xs font-medium text-white disabled:opacity-60 transition-colors"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{ordering ? 'Placing…' : 'Place Order'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Photo Search Modal */}
      {photoSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]">
          <div className="pixora-card w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-2xl p-6 text-p-text">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-semibold">{t.photoSearch}</h3>
                <p className="mt-0.5 text-xs text-p-muted">
                  Upload any inspiration photo to discover visually matching frames &amp; gifts.
                </p>
              </div>
              <button
                type="button"
                onClick={onClosePhotoSearch}
                className="rounded-lg p-1 text-p-muted hover:bg-black/5 dark:hover:bg-white/5"
                aria-label="Close photo search"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-[12px] border border-dashed border-p-border bg-p-bg p-6 text-center transition-colors hover:border-p-accent">
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="Uploaded visual search preview"
                  className="h-36 w-auto rounded-[10px] object-cover"
                />
              ) : (
                <>
                  <Camera className="h-7 w-7 text-p-accent" />
                  <span className="mt-2 text-sm font-medium">Choose or drop a photo</span>
                  <span className="mt-0.5 text-xs text-p-muted">
                    JPG, PNG supported · analyzed on device
                  </span>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handlePhotoSearchUpload(file);
                  e.target.value = '';
                }}
              />
              {photoPreview && (
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-p-accent dark:text-p-accent-soft">
                  <Upload className="h-3.5 w-3.5" /> Change photo
                </span>
              )}
            </label>

            {photoHex && photoMatches.length > 0 && (
              <div className="mt-5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">Visually Similar Recommendations</span>
                  <span className="inline-flex items-center gap-1.5 text-p-muted tabular-nums">
                    <span
                      className="inline-block h-3.5 w-3.5 rounded-full border border-white/25"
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
                      className="flex items-center gap-3 rounded-[10px] border border-p-border bg-p-bg p-2.5 text-left hover:border-p-accent"
                    >
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-[8px]">
                        <ProductArtwork product={item} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium truncate">{item.name}</p>
                        <p className="text-[11px] font-semibold text-p-accent dark:text-p-accent-soft tabular-nums">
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
