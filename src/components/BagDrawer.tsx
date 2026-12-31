import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatInr } from '../i18n/translations';
import { AuthSession, Product } from '../types/pixora';
import { ProductArtwork } from './ProductArtwork';

export interface BagItem {
  product: Product;
  quantity: number;
}

interface BagDrawerProps {
  open: boolean;
  onClose: () => void;
  items: BagItem[];
  session: AuthSession;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: () => Promise<void>;
}

export const BagDrawer: React.FC<BagDrawerProps> = ({
  open,
  onClose,
  items,
  session,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}) => {
  const [checkingOut, setCheckingOut] = React.useState(false);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const total = session.isVip ? Math.round(subtotal * 0.85) : subtotal;

  const handleCheckout = async () => {
    setCheckingOut(true);
    try {
      await onCheckout();
      onClose();
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        onClick={onClose}
        className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
        aria-label="Close bag"
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-p-border bg-p-bg text-p-text">
        <div className="flex items-center justify-between border-b border-p-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-p-accent" />
            <h2 className="font-display text-lg font-semibold">
              Your Bag <span className="text-sm font-sans font-normal text-p-muted tabular-nums">({items.reduce((s, i) => s + i.quantity, 0)})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-p-muted hover:bg-black/5 dark:hover:bg-white/5"
            aria-label="Close bag drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <ShoppingBag className="h-8 w-8 text-p-muted/70" />
              <p className="mt-3 text-sm font-medium">Your bag is empty</p>
              <p className="mt-1 text-xs text-p-muted">
                Add handcrafted frames, resin art, or custom gifts to checkout together.
              </p>
            </div>
          ) : (
            items.map(({ product, quantity }) => {
              const unit = session.isVip ? Math.round(product.price * 0.85) : product.price;
              return (
                <div
                  key={product.id}
                  className="flex gap-3.5 border-b border-p-border pb-4"
                >
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-[10px]">
                    <ProductArtwork product={product} />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{product.name}</p>
                        <p className="text-xs text-p-muted truncate">
                          {product.shop}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        className="p-1 text-p-muted hover:text-rose-500"
                        aria-label={`Remove ${product.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="inline-flex items-center rounded-lg border border-p-border bg-white dark:bg-p-surface">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, -1)}
                          className="flex h-7 w-7 items-center justify-center hover:bg-black/5 dark:hover:bg-white/5"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, 1)}
                          className="flex h-7 w-7 items-center justify-center hover:bg-black/5 dark:hover:bg-white/5"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold tabular-nums">
                        {formatInr(unit * quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-p-border bg-white/70 dark:bg-p-surface p-5 space-y-3">
            <div className="flex items-center justify-between text-xs text-p-muted">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatInr(subtotal)}</span>
            </div>
            {session.isVip && (
              <div className="flex items-center justify-between text-xs font-medium text-p-accent dark:text-p-accent-soft">
                <span>VIP Gold Discount (15%)</span>
                <span className="tabular-nums">−{formatInr(subtotal - total)}</span>
              </div>
            )}
            <div className="flex items-center justify-between border-t border-p-border pt-3 text-base font-semibold">
              <span>Total</span>
              <span className="tabular-nums">{formatInr(total)}</span>
            </div>
            <button
              type="button"
              disabled={checkingOut}
              onClick={handleCheckout}
              className="mt-2 flex h-11 w-full items-center justify-center rounded-full bg-p-accent hover:bg-p-accent-hover text-sm font-semibold text-white transition-colors disabled:opacity-60"
            >
              {checkingOut ? 'Placing orders...' : 'Place Order'}
            </button>
            <p className="text-center text-[11px] text-p-muted tabular-nums">
              SMS confirmation sent to +91 {session.mobile}
            </p>
          </div>
        )}
      </aside>
    </div>
  );
};
