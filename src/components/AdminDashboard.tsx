import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Eye,
  EyeOff,
  ImagePlus,
  KeyRound,
  Languages,
  LogOut,
  Mail,
  MapPin,
  Megaphone,
  Moon,
  Package,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Star,
  Store,
  Sun,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { PRODUCT_CATEGORIES, WALL_COLOR_OPTIONS } from '../data/seed';
import { formatInr, translateCategory, translateStatus, useT } from '../i18n/translations';
import { ApiMode, getAdminCredentials } from '../services/api';
import {
  AdminCredentials,
  AuthSession,
  ColorPalette,
  Language,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  Shop,
  SiteSettings,
  ThemeMode,
  WallColorTone,
} from '../types/pixora';
import { PalettePicker } from './PalettePicker';
import { ProductArtwork } from './ProductArtwork';

interface AdminDashboardProps {
  session: AuthSession;
  shops: Shop[];
  products: Product[];
  allOrders: Order[];
  reviewCount: number;
  siteSettings: SiteSettings;
  lang: Language;
  onToggleLang: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  palette: ColorPalette;
  onSelectPalette: (palette: ColorPalette) => void;
  onAddProduct: (input: Omit<Product, 'id'>) => Promise<void>;
  onUpdateProduct: (
    id: string,
    patch: Partial<
      Pick<Product, 'name' | 'category' | 'price' | 'shop' | 'wallColor' | 'description' | 'image'>
    >
  ) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onCreateShop: (input: Omit<Shop, 'id'>) => void;
  onUpdateShop: (updated: Shop) => void;
  onDeleteShop: (id: string) => void;
  onUpdateOrderStatus: (id: string, status: OrderStatus) => Promise<void>;
  onBroadcast: (title: string, message: string) => Promise<void>;
  onSaveSiteSettings: (next: SiteSettings) => void;
  onUpdateAdminCreds: (next: AdminCredentials) => void;
  onSignOut: () => void;
  onToast: (message: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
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

const BANNER_PRESETS = [
  {
    label: 'Emerald',
    value: 'linear-gradient(135deg, #121C1A 0%, #1E443B 55%, #2E7D6B 100%)',
  },
  {
    label: 'Rosewood',
    value: 'linear-gradient(135deg, #2B1120 0%, #6D1D45 55%, #E11D48 100%)',
  },
  {
    label: 'Royal Gold',
    value: 'linear-gradient(135deg, #1F190C 0%, #5C4312 55%, #B45309 100%)',
  },
  {
    label: 'Ocean',
    value: 'linear-gradient(135deg, #0B192C 0%, #1D4E89 55%, #0284C7 100%)',
  },
];

interface ShopDraft {
  id?: string;
  name: string;
  owner: string;
  phone: string;
  city: string;
  address: string;
  hours: string;
  rating: string;
  bio: string;
  categories: ProductCategory[];
  bannerGradient: string;
  reviewCount: number;
  openHour: number;
  closeHour: number;
}

function emptyShopDraft(): ShopDraft {
  return {
    name: '',
    owner: '',
    phone: '+91 ',
    city: 'Salem',
    address: '',
    hours: '9:00 AM – 9:00 PM',
    rating: '4.8',
    bio: '',
    categories: ['Frames', 'Customised Gifts'],
    bannerGradient: BANNER_PRESETS[0].value,
    reviewCount: 0,
    openHour: 9,
    closeHour: 21,
  };
}

function shopToDraft(shop: Shop): ShopDraft {
  return {
    id: shop.id,
    name: shop.name,
    owner: shop.owner,
    phone: shop.phone,
    city: shop.city,
    address: shop.address,
    hours: shop.hours,
    rating: String(shop.rating),
    bio: shop.bio,
    categories: shop.categories.length > 0 ? shop.categories : ['Frames'],
    bannerGradient: shop.bannerGradient || BANNER_PRESETS[0].value,
    reviewCount: shop.reviewCount,
    openHour: shop.openHour,
    closeHour: shop.closeHour,
  };
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  session,
  shops,
  products,
  allOrders,
  reviewCount,
  siteSettings,
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  palette,
  onSelectPalette,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onCreateShop,
  onUpdateShop,
  onDeleteShop,
  onUpdateOrderStatus,
  onBroadcast,
  onSaveSiteSettings,
  onUpdateAdminCreds,
  onSignOut,
  onToast,
  apiMode,
  onRetryLive,
}) => {
  const t = useT(lang);
  const ta = lang === 'ta';

  const [tab, setTab] = useState<'products' | 'shops' | 'orders' | 'broadcast' | 'account'>('products');

  // Add Product form
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<ProductCategory>('Frames');
  const [newPrice, setNewPrice] = useState('');
  const [newShop, setNewShop] = useState(shops[0]?.name || 'A1 Frame Studio');
  const [newWallColor, setNewWallColor] = useState<WallColorTone>('Cream / White');
  const [newDesc, setNewDesc] = useState('');
  const [newImage, setNewImage] = useState('');
  const [addingProduct, setAddingProduct] = useState(false);
  const addImageInputRef = useRef<HTMLInputElement>(null);

  // Inline price draft & delete confirm
  const [editingPrices, setEditingPrices] = useState<Record<string, string>>({});
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // Edit Product Modal
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState<ProductCategory>('Frames');
  const [editPrice, setEditPrice] = useState('');
  const [editShop, setEditShop] = useState('');
  const [editWallColor, setEditWallColor] = useState<WallColorTone>('Any');
  const [editDesc, setEditDesc] = useState('');
  const [editImage, setEditImage] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);
  const editImageInputRef = useRef<HTMLInputElement>(null);

  // Shop Modal & Delete Confirm
  const [shopModalOpen, setShopModalOpen] = useState(false);
  const [shopDraft, setShopDraft] = useState<ShopDraft>(emptyShopDraft);
  const [deleteShopTargetId, setDeleteShopTargetId] = useState<string | null>(null);

  // Broadcast form
  const [bcTitle, setBcTitle] = useState('');
  const [bcMessage, setBcMessage] = useState('');
  const [sendingBc, setSendingBc] = useState(false);

  // Account: Admin Credentials form
  const [currentPw, setCurrentPw] = useState('');
  const [nextAdminId, setNextAdminId] = useState(
    () => session.adminId || getAdminCredentials().adminId
  );
  const [nextPw, setNextPw] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNextPw, setShowNextPw] = useState(false);
  const [credError, setCredError] = useState('');

  // Account: Support Settings form
  const [supportPhone, setSupportPhone] = useState(siteSettings.supportPhone);
  const [supportEmail, setSupportEmail] = useState(siteSettings.supportEmail);

  const totalRevenue = useMemo(
    () =>
      allOrders
        .filter((o) => o.status !== 'Cancelled')
        .reduce((acc, o) => acc + o.price, 0),
    [allOrders]
  );

  const readFileAsDataUrl = (file: File, onDone: (url: string) => void) => {
    if (!file.type.startsWith('image/')) {
      onToast('Please choose a valid image file (JPG, PNG, WebP).', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onDone(reader.result);
      }
    };
    reader.onerror = () => {
      onToast('Could not read the selected image. Try another file.', 'error');
    };
    reader.readAsDataURL(file);
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(newPrice);
    if (!newName.trim() || !numericPrice || numericPrice <= 0) {
      onToast('Enter a valid product name and price.', 'warning');
      return;
    }
    setAddingProduct(true);
    try {
      await onAddProduct({
        name: newName.trim(),
        category: newCategory,
        price: Math.round(numericPrice),
        shop: newShop || shops[0]?.name || 'A1 Frame Studio',
        wallColor: newWallColor,
        description: newDesc.trim() || undefined,
        image: newImage.trim() || undefined,
        artworkVariant: newImage.trim()
          ? 'photo'
          : newCategory === 'Frames'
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
      setNewDesc('');
      setNewImage('');
    } finally {
      setAddingProduct(false);
    }
  };

  const openEditProduct = (product: Product) => {
    setEditingProduct(product);
    setEditName(product.name);
    setEditCategory(product.category);
    setEditPrice(String(product.price));
    setEditShop(product.shop);
    setEditWallColor(product.wallColor);
    setEditDesc(product.description || '');
    setEditImage(product.image || '');
  };

  const handleSaveEditProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const numericPrice = Math.round(Number(editPrice));
    if (!editName.trim() || !numericPrice || numericPrice <= 0) {
      onToast('Enter a valid product name and price.', 'warning');
      return;
    }
    setSavingProduct(true);
    try {
      await onUpdateProduct(editingProduct.id, {
        name: editName.trim(),
        category: editCategory,
        price: numericPrice,
        shop: editShop,
        wallColor: editWallColor,
        description: editDesc.trim(),
        image: editImage.trim(),
      });
      setEditingProduct(null);
    } finally {
      setSavingProduct(false);
    }
  };

  const openAddShop = () => {
    setShopDraft(emptyShopDraft());
    setShopModalOpen(true);
  };

  const openEditShop = (shop: Shop) => {
    setShopDraft(shopToDraft(shop));
    setShopModalOpen(true);
  };

  const toggleShopCategory = (cat: ProductCategory) => {
    setShopDraft((prev) => {
      const exists = prev.categories.includes(cat);
      if (exists) {
        return {
          ...prev,
          categories: prev.categories.length > 1 ? prev.categories.filter((c) => c !== cat) : prev.categories,
        };
      }
      return { ...prev, categories: [...prev.categories, cat] };
    });
  };

  const handleSaveShop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopDraft.name.trim() || !shopDraft.owner.trim() || !shopDraft.phone.trim()) {
      onToast('Shop name, owner, and phone are required.', 'warning');
      return;
    }
    const ratingVal = Math.min(5, Math.max(1, Number(shopDraft.rating) || 4.8));
    const payload: Omit<Shop, 'id'> = {
      name: shopDraft.name.trim(),
      owner: shopDraft.owner.trim(),
      phone: shopDraft.phone.trim(),
      city: shopDraft.city.trim() || 'Salem',
      address: shopDraft.address.trim() || shopDraft.city.trim() || 'Tamil Nadu',
      hours: shopDraft.hours.trim() || '9:00 AM – 9:00 PM',
      rating: Number(ratingVal.toFixed(1)),
      bio: shopDraft.bio.trim() || 'Custom frames, resin art, and personalized gifts.',
      categories: shopDraft.categories.length > 0 ? shopDraft.categories : ['Frames'],
      bannerGradient: shopDraft.bannerGradient,
      reviewCount: shopDraft.reviewCount,
      openHour: shopDraft.openHour,
      closeHour: shopDraft.closeHour,
    };

    if (shopDraft.id) {
      onUpdateShop({ ...payload, id: shopDraft.id });
    } else {
      onCreateShop(payload);
    }
    setShopModalOpen(false);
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

  const handleCredsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCredError('');
    const current = getAdminCredentials();
    if (currentPw !== current.password) {
      setCredError(
        ta
          ? 'தற்போதைய கடவுச்சொல் தவறானது.'
          : 'Current password is incorrect.'
      );
      return;
    }
    const trimmedId = nextAdminId.trim();
    if (!trimmedId || nextPw.length < 4) {
      setCredError(
        ta
          ? 'Admin ID மற்றும் குறைந்தது 4 எழுத்துகள் கொண்ட கடவுச்சொல் தேவை.'
          : 'Enter a valid Admin ID and a new password (at least 4 characters).'
      );
      return;
    }
    onUpdateAdminCreds({ adminId: trimmedId, password: nextPw });
    setCurrentPw('');
    setNextPw('');
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportPhone.trim() || !supportEmail.trim()) {
      onToast('Enter both support phone and email.', 'warning');
      return;
    }
    onSaveSiteSettings({
      supportPhone: supportPhone.trim(),
      supportEmail: supportEmail.trim(),
    });
  };

  const AdminHeader = (
    <header className="sticky top-0 z-30 border-b border-p-border pixora-glass-bar">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-display text-2xl font-bold pixora-text-gradient whitespace-nowrap shrink-0">
            {t.brand}
          </span>
          <span className="hidden sm:inline text-xs font-medium text-p-muted whitespace-nowrap">
            · {t.navAdmin}
          </span>
          <span className="hidden lg:inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 whitespace-nowrap shrink-0">
            <ShieldCheck className="h-3 w-3" />
            <span>{ta ? 'இலவச முழு அணுகல்' : 'Free Full Access'}</span>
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
              className="hidden md:inline-flex h-8 items-center gap-1.5 rounded-lg border border-p-accent/35 bg-p-accent/10 px-2.5 text-[11px] font-semibold text-p-accent dark:text-p-accent-soft hover:bg-p-accent/20 whitespace-nowrap shrink-0"
            >
              <span>{t.localDemoMode}</span>
              <RefreshCw className="h-3 w-3" />
            </button>
          ) : null}
          <PalettePicker
            palette={palette}
            onSelectPalette={onSelectPalette}
            lang={lang}
            align="right"
          />
          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-p-border bg-white dark:bg-white/5 px-3 text-xs font-semibold"
          >
            <Languages className="h-3.5 w-3.5" />
            <span>{lang === 'en' ? 'தமிழ்' : 'EN'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-p-border bg-white dark:bg-white/5"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-p-border bg-white dark:bg-white/5 px-3 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.signOut}</span>
          </button>
        </div>
      </div>
    </header>
  );

  return (
    <div className="min-h-dvh bg-p-bg text-p-text dark:bg-p-bg dark:text-p-text">
      {AdminHeader}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6 pixora-enter">
        {/* Top KPI Row */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: t.totalOrders, value: String(allOrders.length), sub: `${reviewCount} ${ta ? 'மதிப்புரைகள்' : 'reviews'}` },
            { label: t.totalRevenue, value: formatInr(totalRevenue), sub: ta ? 'ரத்து செய்யாதவை' : 'Excl. cancelled' },
            { label: t.activeProducts, value: String(products.length), sub: ta ? 'நேரடி பட்டியல்' : 'Live catalog' },
            { label: ta ? 'கூட்டாளர் கடைகள்' : 'Partner Shops', value: String(shops.length), sub: ta ? 'திருத்தக்கூடியவை' : 'Editable live' },
          ].map((kpi) => (
            <div key={kpi.label} className="pixora-card rounded-2xl p-5">
              <p className="text-xs font-medium text-p-muted">{kpi.label}</p>
              <p className="mt-2 font-display text-2xl font-bold tabular-nums sm:text-3xl">
                {kpi.value}
              </p>
              <p className="mt-1 text-[11px] text-p-muted">{kpi.sub}</p>
            </div>
          ))}
        </section>

        {/* 5-Tab Bar */}
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto border-b border-p-border pb-3">
          {[
            { id: 'products' as const, label: t.tabProducts, icon: Plus },
            { id: 'shops' as const, label: ta ? 'கடைகள்' : 'Shops', icon: Store },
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
                    : 'border border-p-border bg-white dark:bg-white/5 text-p-muted hover:text-p-text'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Add / Edit / Delete Products */}
        {tab === 'products' && (
          <div className="space-y-6">
            <form onSubmit={handleCreateProduct} className="pixora-card rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-semibold">
                  {ta ? 'புதிய தயாரிப்பு சேர்க்க' : 'Add New Product'}
                </h2>
                <span className="text-xs text-p-muted">
                  {ta ? 'வாடிக்கையாளர் பக்கத்தில் உடனே தெரியும்' : 'Syncs live to Customer Home & Shops'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <input
                  type="text"
                  required
                  placeholder={ta ? 'தயாரிப்பு பெயர்' : 'Product name'}
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="h-11 rounded-xl border border-p-border bg-white dark:bg-p-bg px-3.5 text-sm outline-none focus:border-p-accent lg:col-span-2"
                />
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as ProductCategory)}
                  className="h-11 rounded-xl border border-p-border bg-white dark:bg-p-bg px-3 text-sm outline-none focus:border-p-accent"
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
                  placeholder={ta ? 'விலை (₹)' : 'Price (₹)'}
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  className="h-11 rounded-xl border border-p-border bg-white dark:bg-p-bg px-3.5 text-sm tabular-nums outline-none focus:border-p-accent"
                />
                <select
                  value={newShop}
                  onChange={(e) => setNewShop(e.target.value)}
                  className="h-11 rounded-xl border border-p-border bg-white dark:bg-p-bg px-3 text-sm outline-none focus:border-p-accent"
                >
                  {shops.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <input
                  type="text"
                  placeholder={ta ? 'விளக்கம் (விருப்பத்திற்குரியது)' : 'Short description (optional)'}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="h-11 rounded-xl border border-p-border bg-white dark:bg-p-bg px-3.5 text-sm outline-none focus:border-p-accent"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder={ta ? 'படம் URL அல்லது பதிவேற்றவும்' : 'Image URL or upload file'}
                    value={newImage}
                    onChange={(e) => setNewImage(e.target.value)}
                    className="h-11 flex-1 min-w-0 rounded-xl border border-p-border bg-white dark:bg-p-bg px-3.5 text-sm outline-none focus:border-p-accent"
                  />
                  <input
                    ref={addImageInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) readFileAsDataUrl(file, (url) => setNewImage(url));
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => addImageInputRef.current?.click()}
                    className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-p-border bg-white dark:bg-white/5 px-3.5 text-xs font-semibold hover:border-p-accent shrink-0"
                  >
                    <ImagePlus className="h-4 w-4 text-p-accent" />
                    <span className="hidden sm:inline">{ta ? 'பதிவேற்று' : 'Upload'}</span>
                  </button>
                  {newImage && (
                    <button
                      type="button"
                      onClick={() => setNewImage('')}
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-p-border text-rose-500 hover:bg-rose-500/10 shrink-0"
                      aria-label="Clear image"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {newImage && (
                <div className="flex items-center gap-3 rounded-xl border border-p-border bg-p-bg/50 p-2.5 w-fit">
                  <img
                    src={newImage}
                    alt="Preview"
                    className="h-14 w-14 rounded-lg object-cover border border-p-border"
                  />
                  <span className="text-xs text-p-muted pr-2">
                    {ta ? 'படம் தயார்' : 'Image preview ready'}
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-p-muted">{ta ? 'சுவர் நிறம்:' : 'Best wall tone:'}</span>
                  <select
                    value={newWallColor}
                    onChange={(e) => setNewWallColor(e.target.value as WallColorTone)}
                    className="h-9 rounded-lg border border-p-border bg-white dark:bg-p-bg px-2.5 text-xs outline-none focus:border-p-accent"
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
                  disabled={addingProduct}
                  className="inline-flex h-10 items-center gap-2 rounded-xl pixora-gradient px-5 text-xs font-semibold text-white shadow-sm disabled:opacity-60"
                >
                  <Plus className="h-4 w-4" />
                  <span>{addingProduct ? (ta ? 'சேர்க்கிறது...' : 'Adding...') : (ta ? 'தயாரிப்பு சேர்க்க' : 'Add Product')}</span>
                </button>
              </div>
            </form>

            {/* Inventory Table */}
            <div className="pixora-card overflow-hidden rounded-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-p-border text-xs font-semibold text-p-muted">
                    <tr>
                      <th className="px-5 py-3.5">{ta ? 'தயாரிப்பு' : 'Product'}</th>
                      <th className="px-4 py-3.5">{ta ? 'வகை' : 'Category'}</th>
                      <th className="px-4 py-3.5">{ta ? 'கடை' : 'Shop'}</th>
                      <th className="px-4 py-3.5">{ta ? 'சுவர் நிறம்' : 'Wall Tone'}</th>
                      <th className="px-4 py-3.5">{ta ? 'விலை (₹)' : 'Price (₹)'}</th>
                      <th className="px-5 py-3.5 text-right">{ta ? 'செயல்கள்' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-p-border dark:divide-p-border">
                    {products.map((product) => {
                      const draftPrice = editingPrices[product.id] ?? String(product.price);
                      const isDeleting = deleteTargetId === product.id;
                      return (
                        <tr key={product.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-3 min-w-[210px]">
                              <div className="h-11 w-11 rounded-xl overflow-hidden border border-p-border shrink-0">
                                <ProductArtwork
                                  key={`${product.id}-${product.image || 'default'}`}
                                  product={product}
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-semibold truncate">{product.name}</p>
                                {product.description && (
                                  <p className="text-[11px] text-p-muted truncate max-w-[220px]">
                                    {product.description}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-xs text-p-muted whitespace-nowrap">
                            {translateCategory(product.category, lang)}
                          </td>
                          <td className="px-4 py-3.5 text-xs whitespace-nowrap">{product.shop}</td>
                          <td className="px-4 py-3.5 text-xs text-p-muted whitespace-nowrap">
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
                                className="h-9 w-24 rounded-lg border border-p-border bg-white dark:bg-p-bg px-2.5 text-xs font-semibold tabular-nums outline-none focus:border-p-accent"
                              />
                              <button
                                type="button"
                                onClick={async () => {
                                  const next = Math.round(Number(draftPrice));
                                  if (next > 0) {
                                    await onUpdateProduct(product.id, { price: next });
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
                                  {ta ? 'உறுதி' : 'Confirm'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTargetId(null)}
                                  className="rounded-lg border border-p-border px-2.5 py-1.5 text-xs"
                                >
                                  {ta ? 'ரத்து' : 'Cancel'}
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => openEditProduct(product)}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-p-accent hover:bg-p-accent/10"
                                  title="Edit product"
                                  aria-label={`Edit ${product.name}`}
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTargetId(product.id)}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-rose-500 hover:bg-rose-500/10"
                                  title="Delete product"
                                  aria-label={`Delete ${product.name}`}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {products.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-5 py-12 text-center text-sm text-p-muted">
                          {ta
                            ? 'தயாரிப்புகள் இன்னும் சேர்க்கப்படவில்லை.'
                            : 'No products in the catalog yet. Add your first product above.'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Manage Partner Shops */}
        {tab === 'shops' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold">
                  {ta ? 'கூட்டாளர் கடைகள் மேலாண்மை' : 'Manage Partner Shops'}
                </h2>
                <p className="text-xs text-p-muted">
                  {ta
                    ? 'கடை விவரங்கள், முகவரி, நேரம் மற்றும் மதிப்பீட்டை மாற்றலாம்.'
                    : 'Add, edit, or remove partner studios shown across Landing, Home & Shops.'}
                </p>
              </div>
              <button
                type="button"
                onClick={openAddShop}
                className="inline-flex h-10 items-center gap-2 rounded-xl pixora-gradient px-4 text-xs font-semibold text-white shadow-sm"
              >
                <Plus className="h-4 w-4" />
                <span>{ta ? 'கடை சேர்க்க' : 'Add Shop'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {shops.map((shop) => {
                const isDeleting = deleteShopTargetId === shop.id;
                return (
                  <article key={shop.id} className="pixora-card overflow-hidden rounded-2xl flex flex-col">
                    <div
                      className="relative h-28 p-4 flex flex-col justify-end"
                      style={{ backgroundImage: shop.bannerGradient || BANNER_PRESETS[0].value }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                      <div className="relative flex items-end justify-between gap-2 text-white">
                        <div className="min-w-0">
                          <h3 className="font-display text-lg font-bold truncate">{shop.name}</h3>
                          <p className="text-xs text-white/80 inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span>{shop.city}</span>
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-black/40 px-2 py-0.5 text-xs font-bold text-[#FDE047] tabular-nums shrink-0">
                          <Star className="h-3 w-3 fill-current" />
                          {shop.rating.toFixed(1)}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col gap-3 text-xs">
                      <p className="text-p-muted line-clamp-2 leading-relaxed">{shop.bio}</p>

                      <div className="space-y-1.5 text-p-muted">
                        <p className="flex items-center gap-2">
                          <UserCheck className="h-3.5 w-3.5 text-p-accent shrink-0" />
                          <span className="font-medium text-p-text">{shop.owner}</span>
                        </p>
                        <p className="flex items-center gap-2 tabular-nums">
                          <Phone className="h-3.5 w-3.5 text-p-accent shrink-0" />
                          <span>{shop.phone}</span>
                        </p>
                        <p className="flex items-start gap-2">
                          <MapPin className="h-3.5 w-3.5 text-p-accent shrink-0 mt-0.5" />
                          <span className="line-clamp-2">{shop.address}</span>
                        </p>
                        <p className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5 text-p-accent shrink-0" />
                          <span>{shop.hours}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {shop.categories.slice(0, 4).map((cat) => (
                          <span
                            key={cat}
                            className="rounded-lg border border-p-border px-2 py-0.5 text-[10px] font-medium text-p-muted"
                          >
                            {translateCategory(cat, lang)}
                          </span>
                        ))}
                      </div>

                      <div className="mt-auto flex items-center justify-end gap-2 border-t border-p-border pt-3">
                        {isDeleting ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteShop(shop.id);
                                setDeleteShopTargetId(null);
                              }}
                              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                            >
                              {ta ? 'நீக்கு' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteShopTargetId(null)}
                              className="rounded-lg border border-p-border px-3 py-1.5 text-xs"
                            >
                              {ta ? 'ரத்து' : 'Cancel'}
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditShop(shop)}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-p-border px-3 text-xs font-semibold text-p-accent hover:bg-p-accent/10"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span>{ta ? 'திருத்து' : 'Edit'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteShopTargetId(shop.id)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-rose-500 hover:bg-rose-500/10"
                              aria-label={`Delete ${shop.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 3: Manage All Orders */}
        {tab === 'orders' && (
          <div className="pixora-card overflow-hidden rounded-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-p-border text-xs font-semibold text-p-muted">
                  <tr>
                    <th className="px-5 py-3.5">Order ID</th>
                    <th className="px-4 py-3.5">{ta ? 'பொருள்' : 'Item'}</th>
                    <th className="px-4 py-3.5">{ta ? 'விலை' : 'Price'}</th>
                    <th className="px-4 py-3.5">{ta ? 'வாடிக்கையாளர்' : 'Customer'}</th>
                    <th className="px-4 py-3.5">{ta ? 'கடை' : 'Shop'}</th>
                    <th className="px-4 py-3.5">{ta ? 'நேரம்' : 'Timestamp'}</th>
                    <th className="px-5 py-3.5">{ta ? 'நிலை' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-p-border dark:divide-p-border">
                  {allOrders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-5 py-12 text-center text-sm text-p-muted">
                        {ta
                          ? 'வாடிக்கையாளர் ஆர்டர்கள் இன்னும் இல்லை.'
                          : 'No customer orders yet. Orders placed by users will appear here immediately.'}
                      </td>
                    </tr>
                  ) : (
                    allOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                        <td className="px-5 py-3.5 font-semibold text-p-accent dark:text-p-accent-soft tabular-nums whitespace-nowrap">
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
                        <td className="px-4 py-3.5 text-xs text-p-muted tabular-nums whitespace-nowrap">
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
                            className="h-9 rounded-lg border border-p-border bg-white dark:bg-p-bg px-2.5 text-xs font-semibold outline-none focus:border-p-accent"
                          >
                            {ALL_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {translateStatus(st, lang)}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Broadcast Notification */}
        {tab === 'broadcast' && (
          <form onSubmit={handleSendBroadcast} className="pixora-card mx-auto max-w-2xl rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl pixora-gradient text-white">
                <Megaphone className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold">
                  {ta ? 'நேரடி அறிவிப்பு அனுப்பவும்' : 'Broadcast Announcement'}
                </h2>
                <p className="text-xs text-p-muted">
                  {ta
                    ? 'அனைத்து வாடிக்கையாளர்களுக்கும் உடனடியாக செல்லும்.'
                    : 'Delivered immediately to every customer’s live notification drawer.'}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-p-muted dark:text-slate-300">
                {ta ? 'தலைப்பு' : 'Headline'}
              </label>
              <input
                type="text"
                required
                value={bcTitle}
                onChange={(e) => setBcTitle(e.target.value)}
                placeholder="e.g., Pongal Combo Offer — 20% Off All Teak Frames"
                className="mt-1.5 h-11 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg px-3.5 text-sm outline-none focus:border-p-accent"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-p-muted dark:text-slate-300">
                {ta ? 'செய்தி' : 'Message'}
              </label>
              <textarea
                rows={4}
                required
                value={bcMessage}
                onChange={(e) => setBcMessage(e.target.value)}
                placeholder="Share festival discounts, new resin clock drops, or studio timings..."
                className="mt-1.5 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg p-3.5 text-sm outline-none focus:border-p-accent"
              />
            </div>

            <button
              type="submit"
              disabled={sendingBc}
              className="inline-flex h-12 items-center gap-2 rounded-2xl pixora-gradient px-6 text-sm font-semibold text-white shadow-md disabled:opacity-60"
            >
              <Megaphone className="h-4 w-4" />
              <span>
                {sendingBc
                  ? ta ? 'அனுப்புகிறது...' : 'Broadcasting...'
                  : ta ? 'அறிவிப்பு அனுப்பு' : 'Send Live Broadcast'}
              </span>
            </button>
          </form>
        )}

        {/* Tab 5: My Account & Site Settings */}
        {tab === 'account' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Verified Free Access Summary */}
            <div className="pixora-card rounded-2xl p-6 sm:p-7 space-y-5 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl pixora-gradient text-white shadow-lg">
                    <ShieldCheck className="h-7 w-7" />
                  </div>
                  <div>
                    <h2 className="font-display text-2xl font-bold">
                      {ta ? 'சரிபார்க்கப்பட்ட நிர்வாகி' : 'Verified Store Admin'}
                    </h2>
                    <p className="text-sm text-p-muted">
                      Admin ID: <span className="font-semibold text-p-text">{session.adminId || getAdminCredentials().adminId}</span>
                    </p>
                  </div>
                </div>
                <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  <Check className="h-4 w-4" />
                  <span>{ta ? 'இலவச முழு அணுகல் · வரம்பற்றது' : 'Full Free Access · Unlimited'}</span>
                </div>
              </div>
              <p className="text-xs text-p-muted border-t border-p-border pt-4">
                {ta
                  ? 'சந்தா கட்டணம் இல்லை. அனைத்து தயாரிப்புகள், கடைகள், ஆர்டர்கள் மற்றும் அறிவிப்புகளை எப்போதும் மாற்றலாம்.'
                  : 'No subscription fee or expiry gate. You have unrestricted free access to manage all products, shops, orders, broadcasts, and contact settings.'}
              </p>
            </div>

            {/* Update Admin Credentials */}
            <form onSubmit={handleCredsSubmit} className="pixora-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <KeyRound className="h-5 w-5 text-p-accent" />
                <h3 className="font-display text-lg font-bold">
                  {ta ? 'Admin ID & கடவுச்சொல் மாற்று' : 'Update Admin Login'}
                </h3>
              </div>

              <div>
                <label className="block text-xs font-semibold text-p-muted">
                  {ta ? 'தற்போதைய கடவுச்சொல்' : 'Current Password'}
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showCurrentPw ? 'text' : 'password'}
                    required
                    value={currentPw}
                    onChange={(e) => {
                      setCurrentPw(e.target.value);
                      setCredError('');
                    }}
                    placeholder="Enter current password"
                    className="h-11 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg pl-3.5 pr-11 text-sm outline-none focus:border-p-accent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-p-muted hover:text-p-text"
                    aria-label="Toggle current password visibility"
                  >
                    {showCurrentPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-p-muted">
                  {ta ? 'புதிய Admin ID' : 'New Admin ID'}
                </label>
                <input
                  type="text"
                  required
                  value={nextAdminId}
                  onChange={(e) => {
                    setNextAdminId(e.target.value);
                    setCredError('');
                  }}
                  placeholder="admin"
                  className="mt-1.5 h-11 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg px-3.5 text-sm outline-none focus:border-p-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-p-muted">
                  {ta ? 'புதிய கடவுச்சொல்' : 'New Password'}
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showNextPw ? 'text' : 'password'}
                    required
                    minLength={4}
                    value={nextPw}
                    onChange={(e) => {
                      setNextPw(e.target.value);
                      setCredError('');
                    }}
                    placeholder="Minimum 4 characters"
                    className="h-11 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg pl-3.5 pr-11 text-sm outline-none focus:border-p-accent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNextPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-p-muted hover:text-p-text"
                    aria-label="Toggle new password visibility"
                  >
                    {showNextPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {credError && (
                <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-300">
                  {credError}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex h-11 items-center gap-2 rounded-xl pixora-gradient px-5 text-xs font-semibold text-white shadow-sm"
              >
                <Save className="h-4 w-4" />
                <span>{ta ? 'உள்நுழைவை சேமி' : 'Save Login Credentials'}</span>
              </button>
            </form>

            {/* Support Contact Settings */}
            <form onSubmit={handleSupportSubmit} className="pixora-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <Phone className="h-5 w-5 text-p-accent" />
                <h3 className="font-display text-lg font-bold">
                  {ta ? 'உதவி தொடர்பு விவரங்கள்' : 'Support Contact Settings'}
                </h3>
              </div>

              <p className="text-xs text-p-muted">
                {ta
                  ? 'இவை முகப்பு மற்றும் வாடிக்கையாளர் உதவி மையத்தில் காண்பிக்கப்படும்.'
                  : 'Displayed live in the Landing footer and Customer Help Center.'}
              </p>

              <div>
                <label className="block text-xs font-semibold text-p-muted">
                  {ta ? 'உதவி தொலைபேசி எண்' : 'Support Phone'}
                </label>
                <div className="relative mt-1.5">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-p-muted" />
                  <input
                    type="text"
                    required
                    value={supportPhone}
                    onChange={(e) => setSupportPhone(e.target.value)}
                    placeholder="+91 98765 00000"
                    className="h-11 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg pl-10 pr-3.5 text-sm tabular-nums outline-none focus:border-p-accent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-p-muted">
                  {ta ? 'உதவி மின்னஞ்சல்' : 'Support Email'}
                </label>
                <div className="relative mt-1.5">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-p-muted" />
                  <input
                    type="email"
                    required
                    value={supportEmail}
                    onChange={(e) => setSupportEmail(e.target.value)}
                    placeholder="support@pixoraapp.in"
                    className="h-11 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg pl-10 pr-3.5 text-sm outline-none focus:border-p-accent"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex h-11 items-center gap-2 rounded-xl pixora-gradient px-5 text-xs font-semibold text-white shadow-sm"
              >
                <Save className="h-4 w-4" />
                <span>{ta ? 'தொடர்பு விவரங்களை சேமி' : 'Save Support Settings'}</span>
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveEditProduct}
            className="pixora-card w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-3 border-b border-p-border pb-3">
              <h3 className="font-display text-xl font-bold">
                {ta ? 'தயாரிப்பை திருத்து' : 'Edit Product'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-p-border hover:bg-p-bg"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-p-muted">
                  {ta ? 'தயாரிப்பு பெயர்' : 'Product Name'}
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg px-3.5 text-sm outline-none focus:border-p-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-p-muted">
                  {ta ? 'வகை' : 'Category'}
                </label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value as ProductCategory)}
                  className="mt-1 h-11 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg px-3 text-sm outline-none focus:border-p-accent"
                >
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {translateCategory(c, lang)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-p-muted">
                  {ta ? 'விலை (₹)' : 'Price (₹)'}
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg px-3.5 text-sm tabular-nums outline-none focus:border-p-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-p-muted">
                  {ta ? 'கடை' : 'Shop'}
                </label>
                <select
                  value={editShop}
                  onChange={(e) => setEditShop(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg px-3 text-sm outline-none focus:border-p-accent"
                >
                  {shops.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                  {!shops.some((s) => s.name === editShop) && editShop && (
                    <option value={editShop}>{editShop}</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-p-muted">
                  {ta ? 'சுவர் நிறம்' : 'Wall Color Tone'}
                </label>
                <select
                  value={editWallColor}
                  onChange={(e) => setEditWallColor(e.target.value as WallColorTone)}
                  className="mt-1 h-11 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg px-3 text-sm outline-none focus:border-p-accent"
                >
                  {WALL_COLOR_OPTIONS.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-p-muted">
                  {ta ? 'விளக்கம்' : 'Description'}
                </label>
                <textarea
                  rows={2}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  placeholder="Describe size, finish, and customization options..."
                  className="mt-1 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg p-3 text-sm outline-none focus:border-p-accent"
                />
              </div>

              <div className="sm:col-span-2 space-y-2">
                <label className="block text-xs font-semibold text-p-muted">
                  {ta ? 'படம் (URL அல்லது பதிவேற்றம்)' : 'Product Image (URL or Upload)'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editImage}
                    onChange={(e) => setEditImage(e.target.value)}
                    placeholder="https://... or upload an image"
                    className="h-11 flex-1 min-w-0 rounded-xl border border-p-border bg-white dark:bg-p-bg px-3.5 text-sm outline-none focus:border-p-accent"
                  />
                  <input
                    ref={editImageInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) readFileAsDataUrl(file, (url) => setEditImage(url));
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => editImageInputRef.current?.click()}
                    className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-p-border px-3.5 text-xs font-semibold hover:border-p-accent shrink-0"
                  >
                    <ImagePlus className="h-4 w-4 text-p-accent" />
                    <span>{ta ? 'பதிவேற்று' : 'Upload'}</span>
                  </button>
                  {editImage && (
                    <button
                      type="button"
                      onClick={() => setEditImage('')}
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-p-border text-rose-500 hover:bg-rose-500/10 shrink-0"
                      aria-label="Remove image"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                {editImage && (
                  <img
                    src={editImage}
                    alt="Product preview"
                    className="h-28 w-28 rounded-xl object-cover border border-p-border"
                  />
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-p-border pt-4">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="h-10 rounded-xl border border-p-border px-4 text-xs font-semibold"
              >
                {ta ? 'ரத்து' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={savingProduct}
                className="inline-flex h-10 items-center gap-2 rounded-xl pixora-gradient px-5 text-xs font-semibold text-white shadow-sm disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>{savingProduct ? (ta ? 'சேமிக்கிறது...' : 'Saving...') : (ta ? 'மாற்றங்களை சேமி' : 'Save Changes')}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add / Edit Shop Modal */}
      {shopModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveShop}
            className="pixora-card w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-3 border-b border-p-border pb-3">
              <h3 className="font-display text-xl font-bold">
                {shopDraft.id
                  ? ta ? 'கடையை திருத்து' : 'Edit Partner Shop'
                  : ta ? 'புதிய கடை சேர்க்க' : 'Add Partner Shop'}
              </h3>
              <button
                type="button"
                onClick={() => setShopModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-p-border hover:bg-p-bg"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-p-muted">
                  {ta ? 'கடை பெயர்' : 'Shop Name'}
                </label>
                <input
                  type="text"
                  required
                  value={shopDraft.name}
                  onChange={(e) => setShopDraft((d) => ({ ...d, name: e.target.value }))}
                  placeholder="e.g., A1 Frame Studio"
                  className="mt-1 h-11 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg px-3.5 text-sm outline-none focus:border-p-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-p-muted">
                  {ta ? 'உரிமையாளர்' : 'Owner Name'}
                </label>
                <input
                  type="text"
                  required
                  value={shopDraft.owner}
                  onChange={(e) => setShopDraft((d) => ({ ...d, owner: e.target.value }))}
                  placeholder="e.g., Karthik Murugan"
                  className="mt-1 h-11 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg px-3.5 text-sm outline-none focus:border-p-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-p-muted">
                  {ta ? 'தொலைபேசி' : 'Phone'}
                </label>
                <input
                  type="text"
                  required
                  value={shopDraft.phone}
                  onChange={(e) => setShopDraft((d) => ({ ...d, phone: e.target.value }))}
                  placeholder="+91 94432 18765"
                  className="mt-1 h-11 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg px-3.5 text-sm tabular-nums outline-none focus:border-p-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-p-muted">
                  {ta ? 'நகரம்' : 'City'}
                </label>
                <input
                  type="text"
                  value={shopDraft.city}
                  onChange={(e) => setShopDraft((d) => ({ ...d, city: e.target.value }))}
                  placeholder="Edappadi / Salem / Erode"
                  className="mt-1 h-11 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg px-3.5 text-sm outline-none focus:border-p-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-p-muted">
                  {ta ? 'மதிப்பீடு (1–5)' : 'Rating (1–5)'}
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={1}
                  max={5}
                  value={shopDraft.rating}
                  onChange={(e) => setShopDraft((d) => ({ ...d, rating: e.target.value }))}
                  className="mt-1 h-11 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg px-3.5 text-sm tabular-nums outline-none focus:border-p-accent"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-p-muted">
                  {ta ? 'முழு முகவரி' : 'Full Address'}
                </label>
                <input
                  type="text"
                  value={shopDraft.address}
                  onChange={(e) => setShopDraft((d) => ({ ...d, address: e.target.value }))}
                  placeholder="Door no, Street, Area, District, PIN"
                  className="mt-1 h-11 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg px-3.5 text-sm outline-none focus:border-p-accent"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-p-muted">
                  {ta ? 'திறக்கும் நேரம்' : 'Opening Hours'}
                </label>
                <input
                  type="text"
                  value={shopDraft.hours}
                  onChange={(e) => setShopDraft((d) => ({ ...d, hours: e.target.value }))}
                  placeholder="9:00 AM – 9:00 PM"
                  className="mt-1 h-11 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg px-3.5 text-sm outline-none focus:border-p-accent"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-p-muted">
                  {ta ? 'கடை அறிமுகம்' : 'Studio Bio'}
                </label>
                <textarea
                  rows={2}
                  value={shopDraft.bio}
                  onChange={(e) => setShopDraft((d) => ({ ...d, bio: e.target.value }))}
                  placeholder="Specialties, materials, delivery promise..."
                  className="mt-1 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg p-3 text-sm outline-none focus:border-p-accent"
                />
              </div>

              <div className="sm:col-span-2 space-y-2">
                <label className="block text-xs font-semibold text-p-muted">
                  {ta ? 'பேனர் நிறம்' : 'Banner Style'}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {BANNER_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setShopDraft((d) => ({ ...d, bannerGradient: preset.value }))}
                      className={`h-9 rounded-xl text-[11px] font-semibold text-white transition-all ${
                        shopDraft.bannerGradient === preset.value
                          ? 'ring-2 ring-offset-2 ring-p-accent ring-offset-p-bg'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundImage: preset.value }}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sm:col-span-2 space-y-2">
                <label className="block text-xs font-semibold text-p-muted">
                  {ta ? 'வகைகள்' : 'Categories'}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PRODUCT_CATEGORIES.map((cat) => {
                    const selected = shopDraft.categories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleShopCategory(cat)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                          selected
                            ? 'pixora-gradient text-white'
                            : 'border border-p-border text-p-muted hover:text-p-text'
                        }`}
                      >
                        {translateCategory(cat, lang)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-p-border pt-4">
              <button
                type="button"
                onClick={() => setShopModalOpen(false)}
                className="h-10 rounded-xl border border-p-border px-4 text-xs font-semibold"
              >
                {ta ? 'ரத்து' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-2 rounded-xl pixora-gradient px-5 text-xs font-semibold text-white shadow-sm"
              >
                <Save className="h-4 w-4" />
                <span>{ta ? 'கடையை சேமி' : 'Save Shop'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
