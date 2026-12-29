import React, { useMemo, useState } from 'react';
import {
  Check,
  Languages,
  LogOut,
  Megaphone,
  Moon,
  Package,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Sun,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { PRODUCT_CATEGORIES, WALL_COLOR_OPTIONS } from '../data/seed';
import { formatInr, translateCategory, translateStatus, useT } from '../i18n/translations';
import { ApiMode } from '../services/api';
import {
  AuthSession,
  Language,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  Shop,
  ThemeMode,
  WallColorTone,
} from '../types/pixora';
import { QrCodeCanvas } from './QrCodeCanvas';

interface AdminDashboardProps {
  session: AuthSession;
  shops: Shop[];
  products: Product[];
  allOrders: Order[];
  reviewCount: number;
  lang: Language;
  onToggleLang: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onActivateSub: (plan: 'monthly' | 'yearly') => Promise<void>;
  onAddProduct: (input: Omit<Product, 'id'>) => Promise<void>;
  onUpdateProductPrice: (id: string, price: number) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onUpdateOrderStatus: (id: string, status: OrderStatus) => Promise<void>;
  onBroadcast: (title: string, message: string) => Promise<void>;
  onSignOut: () => void;
  apiMode: ApiMode;
  onRetryLive: () => void;
}

const ALL_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed (SMS Sent)',
  'Packed',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  session,
  shops,
  products,
  allOrders,
  reviewCount,
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  onActivateSub,
  onAddProduct,
  onUpdateProductPrice,
  onDeleteProduct,
  onUpdateOrderStatus,
  onBroadcast,
  onSignOut,
  apiMode,
  onRetryLive,
}) => {
  const t = useT(lang);
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('yearly');
  const [activating, setActivating] = useState(false);

  const [tab, setTab] = useState<'products' | 'orders' | 'broadcast' | 'account'>('products');

  // Add Product form
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<ProductCategory>('Frames');
  const [newPrice, setNewPrice] = useState('');
  const [newShop, setNewShop] = useState(shops[0]?.name || 'A1 Frame Studio');
  const [newWallColor, setNewWallColor] = useState<WallColorTone>('Cream / White');
  const [editingPrices, setEditingPrices] = useState<Record<string, string>>({});
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // Broadcast form
  const [bcTitle, setBcTitle] = useState('');
  const [bcMessage, setBcMessage] = useState('');
  const [sendingBc, setSendingBc] = useState(false);

  const subActive = Boolean(
    session.adminSubExpiry && new Date(session.adminSubExpiry).getTime() > Date.now()
  );

  const daysRemaining = useMemo(() => {
    if (!session.adminSubExpiry) return 0;
    const diff = new Date(session.adminSubExpiry).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / 86400000));
  }, [session.adminSubExpiry]);

  const totalRevenue = useMemo(
    () =>
      allOrders
        .filter((o) => o.status !== 'Cancelled')
        .reduce((acc, o) => acc + o.price, 0),
    [allOrders]
  );

  const subAmount = selectedPlan === 'yearly' ? 2499 : 299;
  const subUpiUri = `upi://pay?pa=pixora.startup@upi&pn=Pixora&am=${subAmount}&cu=INR&tn=Pixora%20Admin%20Subscription`;

  const handleActivate = async () => {
    setActivating(true);
    try {
      await onActivateSub(selectedPlan);
    } finally {
      setActivating(false);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(newPrice);
    if (!newName.trim() || !numericPrice || numericPrice <= 0) return;
    await onAddProduct({
      name: newName.trim(),
      category: newCategory,
      price: Math.round(numericPrice),
      shop: newShop,
      wallColor: newWallColor,
      artworkVariant:
        newCategory === 'Frames'
          ? 'matte-black-frame'
          : newCategory === 'Chocolates'
          ? 'ferrero-bouquet'
          : newCategory === 'Birthday'
          ? 'neon-lamp'
          : undefined,
      dominantHex: '#6366F1',
    });
    setNewName('');
    setNewPrice('');
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bcTitle.trim() || !bcMessage.trim()) return;
    setSendingBc(true);
    try {
      await onBroadcast(bcTitle.trim(), bcMessage.trim());
      setBcTitle('');
      setBcMessage('');
    } finally {
      setSendingBc(false);
    }
  };

  // Top Chrome Header for Admin
  const AdminHeader = (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-white/8 pixora-glass-bar">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-display text-2xl font-bold pixora-text-gradient whitespace-nowrap shrink-0">
            {t.brand}
          </span>
          <span className="hidden sm:inline text-xs font-medium text-slate-500 dark:text-[#9AA3B2] whitespace-nowrap">
            · {t.navAdmin}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {apiMode === 'live' ? (
            <span className="hidden md:inline-flex h-8 items-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 whitespace-nowrap shrink-0">
              {t.liveMode}
            </span>
          ) : apiMode === 'local' ? (
            <button
              type="button"
              onClick={onRetryLive}
              title={t.retryConnection}
              className="hidden md:inline-flex h-8 items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 whitespace-nowrap shrink-0"
            >
              <span>{t.localDemoMode}</span>
              <RefreshCw className="h-3 w-3" />
            </button>
          ) : null}
          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-3 text-xs font-semibold"
          >
            <Languages className="h-3.5 w-3.5" />
            <span>{lang === 'en' ? 'தமிழ்' : 'EN'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-3 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.signOut}</span>
          </button>
        </div>
      </div>
    </header>
  );

  // Paywall Gate when subscription inactive or expired
  if (!subActive) {
    return (
      <div className="min-h-dvh bg-[#F6F7FB] text-[#0F172A] dark:bg-[#0B0D14] dark:text-[#F4F6FA]">
        {AdminHeader}
        <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 pixora-enter">
          <div className="text-center max-w-2xl mx-auto">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl pixora-gradient text-white shadow-lg">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h1 className="mt-4 font-display text-3xl font-bold sm:text-4xl">
              {t.adminSubGateTitle}
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-[#9AA3B2]">{t.adminSubGateSub}</p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-12">
            <div className="space-y-4 md:col-span-7">
              <button
                type="button"
                onClick={() => setSelectedPlan('monthly')}
                className={`pixora-card w-full rounded-3xl p-6 text-left transition-all ${
                  selectedPlan === 'monthly' ? 'ring-2 ring-[#FF4B91]' : ''
                }`}
              >
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-bold">Monthly Plan</h2>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9AA3B2]">30 Days full dashboard access</p>
                  </div>
                  <p className="font-display text-3xl font-bold tabular-nums">₹299</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedPlan('yearly')}
                className={`pixora-card w-full rounded-3xl p-6 text-left transition-all ${
                  selectedPlan === 'yearly' ? 'ring-2 ring-[#F59E0B]' : ''
                }`}
              >
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-bold text-amber-600 dark:text-[#FDE047]">
                      Best Value · Save ₹1,089
                    </p>
                    <h2 className="mt-0.5 font-display text-xl font-bold">Yearly Plan</h2>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9AA3B2]">365 Days full dashboard access</p>
                  </div>
                  <p className="font-display text-3xl font-bold tabular-nums">₹2,499</p>
                </div>
              </button>

              <div className="pixora-card rounded-3xl p-5 text-xs text-slate-600 dark:text-[#9AA3B2] space-y-2">
                <p className="font-semibold text-slate-900 dark:text-white">Included with every Admin plan:</p>
                <p className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-500" /> Live product CRUD synced to Customer Home &amp; Shops</p>
                <p className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-500" /> Platform-wide order status updates with customer alerts</p>
                <p className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-500" /> Instant broadcast announcements to all user drawers</p>
              </div>
            </div>

            <div className="pixora-card flex flex-col items-center justify-center rounded-3xl p-6 text-center md:col-span-5">
              <p className="text-xs font-semibold text-slate-500 dark:text-[#9AA3B2]">
                Scan UPI QR to Pay
              </p>
              <QrCodeCanvas value={subUpiUri} size={184} className="mt-4" />
              <p className="mt-3 text-xs font-semibold tabular-nums">
                pixora.startup@upi · {formatInr(subAmount)}
              </p>
              <button
                type="button"
                disabled={activating}
                onClick={handleActivate}
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-2xl pixora-gradient px-4 text-xs sm:text-sm font-semibold text-white shadow-lg hover:opacity-95 disabled:opacity-60"
              >
                <Check className="h-4 w-4 shrink-0" />
                <span className="truncate">{activating ? 'Activating...' : t.activateSubBtn}</span>
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#F6F7FB] text-[#0F172A] dark:bg-[#0B0D14] dark:text-[#F4F6FA]">
      {AdminHeader}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6 pixora-enter">
        {/* Top KPI Row */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: t.totalOrders, value: String(allOrders.length) },
            { label: t.totalRevenue, value: formatInr(totalRevenue) },
            { label: t.activeProducts, value: String(products.length) },
            { label: t.totalReviews, value: String(reviewCount) },
          ].map((kpi) => (
            <div key={kpi.label} className="pixora-card rounded-3xl p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-[#9AA3B2]">{kpi.label}</p>
              <p className="mt-2 font-display text-2xl font-bold tabular-nums sm:text-3xl">
                {kpi.value}
              </p>
            </div>
          ))}
        </section>

        {/* 4-Tab Bar */}
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto border-b border-slate-200 dark:border-white/10 pb-3">
          {[
            { id: 'products' as const, label: t.tabProducts, icon: Plus },
            { id: 'orders' as const, label: t.tabAllOrders, icon: Package },
            { id: 'broadcast' as const, label: t.tabBroadcast, icon: Megaphone },
            { id: 'account' as const, label: t.tabAccount, icon: UserCheck },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all ${
                  active
                    ? 'pixora-gradient text-white shadow-sm'
                    : 'border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-600 dark:text-[#9AA3B2]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Add / Edit Products */}
        {tab === 'products' && (
          <div className="space-y-6">
            <form onSubmit={handleCreateProduct} className="pixora-card rounded-3xl p-6 space-y-4">
              <h2 className="font-display text-xl font-semibold">Add New Product</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <input
                  type="text"
                  required
                  placeholder="Product name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="h-11 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E111A] px-3.5 text-sm outline-none lg:col-span-2"
                />
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as ProductCategory)}
                  className="h-11 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E111A] px-3 text-sm outline-none"
                >
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {translateCategory(c, lang)}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  required
                  placeholder="Price (₹)"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  className="h-11 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E111A] px-3.5 text-sm tabular-nums outline-none"
                />
                <select
                  value={newShop}
                  onChange={(e) => setNewShop(e.target.value)}
                  className="h-11 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E111A] px-3 text-sm outline-none"
                >
                  {shops.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-500 dark:text-[#9AA3B2]">Best wall tone:</span>
                  <select
                    value={newWallColor}
                    onChange={(e) => setNewWallColor(e.target.value as WallColorTone)}
                    className="h-9 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E111A] px-2.5 text-xs outline-none"
                  >
                    {WALL_COLOR_OPTIONS.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="inline-flex h-10 items-center gap-2 rounded-xl pixora-gradient px-5 text-xs font-semibold text-white"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Product</span>
                </button>
              </div>
            </form>

            {/* Inventory Table */}
            <div className="pixora-card overflow-hidden rounded-3xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-500 dark:text-[#9AA3B2]">
                    <tr>
                      <th className="px-5 py-3.5">Product</th>
                      <th className="px-4 py-3.5">Category</th>
                      <th className="px-4 py-3.5">Shop</th>
                      <th className="px-4 py-3.5">Wall Tone</th>
                      <th className="px-4 py-3.5">Price (₹)</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-white/5">
                    {products.map((product) => {
                      const draftPrice = editingPrices[product.id] ?? String(product.price);
                      const isDeleting = deleteTargetId === product.id;
                      return (
                        <tr key={product.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                          <td className="px-5 py-3.5 font-semibold whitespace-nowrap">{product.name}</td>
                          <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-[#9AA3B2] whitespace-nowrap">
                            {product.category}
                          </td>
                          <td className="px-4 py-3.5 text-xs whitespace-nowrap">{product.shop}</td>
                          <td className="px-4 py-3.5 text-xs text-slate-500 dark:text-[#9AA3B2] whitespace-nowrap">
                            {product.wallColor}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                min={1}
                                value={draftPrice}
                                onChange={(e) =>
                                  setEditingPrices((prev) => ({
                                    ...prev,
                                    [product.id]: e.target.value,
                                  }))
                                }
                                className="h-9 w-24 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E111A] px-2.5 text-xs font-semibold tabular-nums outline-none"
                              />
                              <button
                                type="button"
                                onClick={async () => {
                                  const next = Math.round(Number(draftPrice));
                                  if (next > 0) {
                                    await onUpdateProductPrice(product.id, next);
                                    setEditingPrices((prev) => {
                                      const copy = { ...prev };
                                      delete copy[product.id];
                                      return copy;
                                    });
                                  }
                                }}
                                className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25"
                                title="Save price"
                                aria-label="Save price"
                              >
                                <Save className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-right whitespace-nowrap">
                            {isDeleting ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await onDeleteProduct(product.id);
                                    setDeleteTargetId(null);
                                  }}
                                  className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTargetId(null)}
                                  className="rounded-lg border border-slate-200 dark:border-white/10 px-2.5 py-1.5 text-xs"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setDeleteTargetId(product.id)}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-rose-500 hover:bg-rose-500/10"
                                title="Delete product"
                                aria-label={`Delete ${product.name}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {products.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-500 dark:text-[#9AA3B2]">
                          No products in the catalog yet. Add your first product above.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Manage All Orders */}
        {tab === 'orders' && (
          <div className="pixora-card overflow-hidden rounded-3xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-500 dark:text-[#9AA3B2]">
                  <tr>
                    <th className="px-5 py-3.5">Order ID</th>
                    <th className="px-4 py-3.5">Item</th>
                    <th className="px-4 py-3.5">Price</th>
                    <th className="px-4 py-3.5">Customer</th>
                    <th className="px-4 py-3.5">Shop</th>
                    <th className="px-4 py-3.5">Timestamp</th>
                    <th className="px-5 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-white/5">
                  {allOrders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-5 py-12 text-center text-sm text-slate-500 dark:text-[#9AA3B2]">
                        No customer orders yet. Orders placed by users will appear here immediately.
                      </td>
                    </tr>
                  ) : allOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                      <td className="px-5 py-3.5 font-semibold text-[#E11D48] dark:text-[#FF4B91] tabular-nums whitespace-nowrap">
                        {order.id}
                      </td>
                      <td className="px-4 py-3.5 font-medium whitespace-nowrap">{order.productName}</td>
                      <td className="px-4 py-3.5 font-bold tabular-nums whitespace-nowrap">
                        {formatInr(order.price)}
                      </td>
                      <td className="px-4 py-3.5 text-xs tabular-nums whitespace-nowrap">
                        +91 {order.customerMobile}
                      </td>
                      <td className="px-4 py-3.5 text-xs whitespace-nowrap">{order.shop}</td>
                      <td className="px-4 py-3.5 text-xs text-slate-500 dark:text-[#9AA3B2] tabular-nums whitespace-nowrap">
                        {new Date(order.createdAt).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          className="h-9 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E111A] px-2.5 text-xs font-semibold outline-none focus:border-[#E11D48] dark:focus:border-[#FF4B91]"
                        >
                          {ALL_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {translateStatus(st, lang)}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Broadcast Notification */}
        {tab === 'broadcast' && (
          <form onSubmit={handleSendBroadcast} className="pixora-card mx-auto max-w-2xl rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl pixora-gradient text-white">
                <Megaphone className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold">Broadcast Announcement</h2>
                <p className="text-xs text-slate-500 dark:text-[#9AA3B2]">
                  Delivered immediately to every customer’s live notification drawer.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Headline
              </label>
              <input
                type="text"
                required
                value={bcTitle}
                onChange={(e) => setBcTitle(e.target.value)}
                placeholder="e.g., Pongal Combo Offer — 20% Off All Teak Frames"
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E111A] px-3.5 text-sm outline-none focus:border-[#E11D48] dark:focus:border-[#FF4B91]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Message
              </label>
              <textarea
                rows={4}
                required
                value={bcMessage}
                onChange={(e) => setBcMessage(e.target.value)}
                placeholder="Share festival discounts, new resin clock drops, or studio timings..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E111A] p-3.5 text-sm outline-none focus:border-[#E11D48] dark:focus:border-[#FF4B91]"
              />
            </div>

            <button
              type="submit"
              disabled={sendingBc}
              className="inline-flex h-12 items-center gap-2 rounded-2xl pixora-gradient px-6 text-sm font-semibold text-white shadow-md disabled:opacity-60"
            >
              <Megaphone className="h-4 w-4" />
              <span>{sendingBc ? 'Broadcasting...' : 'Send Live Broadcast'}</span>
            </button>
          </form>
        )}

        {/* Tab 4: My Account */}
        {tab === 'account' && (
          <div className="pixora-card mx-auto max-w-2xl rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl pixora-gradient text-white shadow-lg">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold">Verified Store Admin</h2>
                <p className="text-sm text-slate-500 dark:text-[#9AA3B2] tabular-nums">
                  +91 {session.mobile}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-slate-200 dark:border-white/10 pt-5">
              <div>
                <p className="text-xs text-slate-500 dark:text-[#9AA3B2]">Active Plan</p>
                <p className="mt-1 text-base font-bold capitalize">
                  {session.adminSubPlan || 'Monthly'} Admin Plan
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-[#9AA3B2]">Subscription Expiry</p>
                <p className="mt-1 text-base font-bold tabular-nums">
                  {session.adminSubExpiry
                    ? new Date(session.adminSubExpiry).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })
                    : '—'}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
              {daysRemaining} days remaining on your active studio subscription.
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
