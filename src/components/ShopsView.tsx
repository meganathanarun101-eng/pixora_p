import React, { useMemo, useState } from 'react';
import { Clock, MapPin, Phone, Share2, ShoppingBag, Star, User } from 'lucide-react';
import { formatInr, translateCategory, useT } from '../i18n/translations';
import { AuthSession, Language, Product, Shop } from '../types/pixora';
import { ProductArtwork } from './ProductArtwork';

interface ShopsViewProps {
  shops: Shop[];
  products: Product[];
  session: AuthSession;
  lang: Language;
  onOrderProduct: (product: Product) => Promise<void>;
  onShareProduct: (product: Product) => void;
}

function isShopOpen(shop: Shop): boolean {
  const now = new Date();
  const h = now.getHours() + now.getMinutes() / 60;
  return h >= shop.openHour && h <= shop.closeHour;
}

export const ShopsView: React.FC<ShopsViewProps> = ({
  shops,
  products,
  session,
  lang,
  onOrderProduct,
  onShareProduct,
}) => {
  const t = useT(lang);
  const [selectedShopId, setSelectedShopId] = useState<string>(shops[0]?.id || '');

  const selectedShop = useMemo(
    () => shops.find((s) => s.id === selectedShopId) || shops[0],
    [shops, selectedShopId]
  );

  const shopProducts = useMemo(
    () => products.filter((p) => p.shop === selectedShop?.name),
    [products, selectedShop]
  );

  if (!selectedShop) return null;
  const openNow = isShopOpen(selectedShop);

  return (
    <div className="space-y-6 pixora-enter">
      <div>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">{t.shopsTitle}</h1>
        <p className="mt-1 text-sm text-p-muted">{t.shopsSubtitle}</p>
      </div>

      {/* Shop selector tabs */}
      <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
        {shops.map((shop) => {
          const active = shop.id === selectedShop.id;
          return (
            <button
              key={shop.id}
              type="button"
              onClick={() => setSelectedShopId(shop.id)}
              className={`flex min-w-[200px] items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all shrink-0 ${
                active
                  ? 'pixora-gradient border-transparent text-white shadow-md'
                  : 'border-p-border bg-white dark:bg-p-surface text-slate-800 dark:text-slate-100 hover:border-p-accent/50'
              }`}
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{shop.name}</p>
                <p className={`text-xs truncate ${active ? 'text-white/80' : 'text-p-muted'}`}>
                  {shop.city}
                </p>
              </div>
              <span className={`text-xs font-bold tabular-nums shrink-0 ${active ? 'text-[#FDE047]' : 'text-[#EAB308]'}`}>
                {shop.rating.toFixed(1)}★
              </span>
            </button>
          );
        })}
      </div>

      {/* Complete Top-to-Bottom Shop Profile Card */}
      <section className="pixora-card overflow-hidden rounded-2xl">
        <div
          className="relative flex min-h-[180px] flex-col justify-end p-6 sm:p-8"
          style={{ backgroundImage: selectedShop.bannerGradient }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
          <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-end text-white">
            <div>
              <p className="text-xs font-medium text-white/80">
                {selectedShop.city}, Tamil Nadu · {openNow ? t.openNow : t.closedNow}
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold">{selectedShop.name}</h2>
            </div>
            <div className="flex items-center gap-2 text-sm font-semibold tabular-nums">
              <Star className="h-4 w-4 fill-[#FDE047] text-[#FDE047]" />
              <span>{selectedShop.rating.toFixed(1)} / 5</span>
              <span className="text-xs font-normal text-white/75">({selectedShop.reviewCount} reviews)</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 sm:p-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div>
              <p className="text-xs font-semibold text-p-muted">About the Studio</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {selectedShop.bio}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-p-muted">Supported Categories</p>
              <p className="mt-1.5 text-sm font-medium text-slate-800 dark:text-slate-100">
                {selectedShop.categories.map((c) => translateCategory(c, lang)).join(' · ')}
              </p>
            </div>
          </div>

          <div className="space-y-3 border-t border-p-border pt-5 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0 text-sm">
            <div className="flex items-start gap-3">
              <User className="mt-0.5 h-4 w-4 text-p-accent dark:text-p-accent-soft shrink-0" />
              <div>
                <p className="text-xs text-p-muted">{t.ownerLabel}</p>
                <p className="font-semibold">{selectedShop.owner}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 text-p-accent dark:text-p-accent-soft shrink-0" />
              <div>
                <p className="text-xs text-p-muted">Contact Phone</p>
                <a
                  href={`tel:${selectedShop.phone.replace(/\s+/g, '')}`}
                  className="font-semibold text-p-accent dark:text-p-accent-soft hover:underline tabular-nums"
                >
                  {selectedShop.phone}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-p-accent dark:text-p-accent-soft shrink-0" />
              <div>
                <p className="text-xs text-p-muted">Studio Address</p>
                <p className="text-slate-700 dark:text-slate-200">{selectedShop.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 text-p-accent dark:text-p-accent-soft shrink-0" />
              <div>
                <p className="text-xs text-p-muted">Opening Hours</p>
                <p className="font-medium tabular-nums">
                  {selectedShop.hours} ·{' '}
                  <span className={openNow ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>
                    {openNow ? t.openNow : t.closedNow}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Products belonging strictly to selected shop */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-xl font-semibold">
            {t.productsFromShop} {selectedShop.name}
          </h2>
          <span className="text-xs text-p-muted tabular-nums">
            {shopProducts.length} items
          </span>
        </div>

        {shopProducts.length === 0 ? (
          <div className="pixora-card rounded-2xl py-12 px-6 text-center text-sm text-p-muted">
            No products are currently listed for {selectedShop.name}. Check back soon or browse another partner studio.
          </div>
        ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shopProducts.map((product) => {
            const finalPrice = session.isVip ? Math.round(product.price * 0.85) : product.price;
            return (
              <article
                key={product.id}
                className="pixora-card group flex flex-col overflow-hidden rounded-2xl"
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <ProductArtwork product={product} />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-[11px] font-medium text-p-muted">
                    {translateCategory(product.category, lang)} · {product.wallColor}
                  </p>
                  <h3 className="mt-1 text-base font-semibold">{product.name}</h3>
                  <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                    <span className="text-base font-bold tabular-nums">{formatInr(finalPrice)}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onShareProduct(product)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-p-border text-p-muted hover:border-p-accent hover:text-p-accent dark:hover:text-p-accent-soft transition-colors"
                        aria-label={`${t.share} ${product.name}`}
                        title={t.share}
                      >
                        <Share2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOrderProduct(product)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl pixora-gradient px-3.5 text-xs font-semibold text-white"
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
        </div>
        )}
      </section>
    </div>
  );
};
