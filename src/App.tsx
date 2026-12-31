import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { AppShell } from './components/AppShell';
import { BagDrawer, BagItem } from './components/BagDrawer';
import { HomeView } from './components/HomeView';
import { LandingPage } from './components/LandingPage';
import { LoginPage } from './components/LoginPage';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import { OfflineIndicator } from './components/PWAInstallButton';
import { ProfileOrdersView } from './components/ProfileOrdersView';
import { ReviewsView } from './components/ReviewsView';
import { ShareModal, SharePayload } from './components/ShareModal';
import { ShopsView } from './components/ShopsView';
import { StudioView } from './components/StudioView';
import { ToastHost } from './components/ToastHost';
import { VipView } from './components/VipView';
import { WallDetectorView } from './components/WallDetectorView';
import { WeddingView } from './components/WeddingView';
import { getPaletteMeta } from './data/palettes';
import { useT } from './i18n/translations';
import {
  activateUserVip,
  addRecentWatch,
  ApiMode,
  createOrder,
  createProduct,
  createReview,
  createShop,
  createWeddingBooking,
  deleteProduct,
  deleteShop,
  fetchAllOrders,
  fetchNotifications,
  fetchProducts,
  fetchReviews,
  fetchUserOrders,
  fetchWeddingBookings,
  getRecentWatchIds,
  getShops,
  getSiteSettings,
  markAllNotificationsRead,
  probeLiveServer,
  pushNotification,
  saveAdminCredentials,
  saveSiteSettings,
  subscribeApiMode,
  updateOrderStatus,
  updateProduct,
  updateShop,
} from './services/api';
import {
  AdminCredentials,
  AppNotification,
  AppView,
  AuthSession,
  ColorPalette,
  Language,
  Order,
  OrderStatus,
  Product,
  Review,
  Shop,
  SiteSettings,
  ThemeMode,
  ToastMessage,
  WeddingBooking,
} from './types/pixora';

const THEME_KEY = 'pixora_theme_v1';
const PALETTE_KEY = 'pixora_palette_v1';
const LANG_KEY = 'pixora_lang_v1';
const SESSION_KEY = 'pixora_session_v1';

const VALID_PALETTES: ColorPalette[] = ['pine', 'rose', 'gold', 'ocean'];

function safeGetStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore restricted storage environments
  }
}

function safeRemoveStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore restricted storage environments
  }
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = safeGetStorage(THEME_KEY);
    return saved === 'light' ? 'light' : 'dark';
  });

  const [palette, setPalette] = useState<ColorPalette>(() => {
    const saved = safeGetStorage(PALETTE_KEY) as ColorPalette | null;
    return saved && VALID_PALETTES.includes(saved) ? saved : 'rose';
  });

  const [lang, setLang] = useState<Language>(() => {
    const saved = safeGetStorage(LANG_KEY);
    return saved === 'ta' ? 'ta' : 'en';
  });

  const [session, setSession] = useState<AuthSession | null>(() => {
    try {
      const raw = safeGetStorage(SESSION_KEY);
      return raw ? (JSON.parse(raw) as AuthSession) : null;
    } catch {
      return null;
    }
  });

  const t = useT(lang);

  const [authScreen, setAuthScreen] = useState<'landing' | 'login'>('landing');
  const [activeView, setActiveView] = useState<AppView>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [photoSearchOpen, setPhotoSearchOpen] = useState(false);
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);
  const [bagDrawerOpen, setBagDrawerOpen] = useState(false);
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [sharePayload, setSharePayload] = useState<SharePayload | null>(null);

  const [shops, setShops] = useState<Shop[]>(() => getShops());
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() => getSiteSettings());
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [bookings, setBookings] = useState<WeddingBooking[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [apiMode, setApiMode] = useState<ApiMode>('checking');
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);

  useEffect(() => {
    return subscribeApiMode(setApiMode);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.dataset.palette = palette;
    safeSetStorage(THEME_KEY, theme);
    safeSetStorage(PALETTE_KEY, palette);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const paletteMeta = getPaletteMeta(palette);
      meta.setAttribute('content', theme === 'dark' ? paletteMeta.darkBg : paletteMeta.lightBg);
    }
  }, [theme, palette]);

  useEffect(() => {
    safeSetStorage(LANG_KEY, lang);
  }, [lang]);

  useEffect(() => {
    if (session) {
      safeSetStorage(SESSION_KEY, JSON.stringify(session));
    } else {
      safeRemoveStorage(SESSION_KEY);
    }
  }, [session]);

  const toast = useCallback(
    (message: string, tone: ToastMessage['tone'] = 'info') => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4000);
    },
    []
  );

  const refreshData = useCallback(async (currentSession: AuthSession | null) => {
    try {
      setRecentIds(getRecentWatchIds());
      setShops(getShops());
      setSiteSettings(getSiteSettings());
      const [prodList, revList, notifList, allOrdList] = await Promise.all([
        fetchProducts(),
        fetchReviews(),
        fetchNotifications(currentSession?.mobile),
        currentSession?.role === 'admin' ? fetchAllOrders() : Promise.resolve([]),
      ]);
      setProducts(prodList);
      setReviews(revList);
      setNotifications(notifList);
      if (currentSession?.role === 'admin') {
        setAllOrders(allOrdList);
      }

      if (currentSession) {
        setBookings(fetchWeddingBookings(currentSession.mobile));
        const userOrders = await fetchUserOrders(currentSession.mobile);
        setOrders(userOrders);
      } else {
        setBookings([]);
        setOrders([]);
        setAllOrders([]);
      }
    } finally {
      setIsLoadingInitial(false);
    }
  }, []);

  useEffect(() => {
    refreshData(session);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.mobile, session?.role]);

  const handleRetryLive = useCallback(async () => {
    toast(t.connectingServer, 'info');
    const online = await probeLiveServer();
    await refreshData(session);
    toast(
      online
        ? 'Connected to live Pixora backend'
        : 'Backend asleep — continuing in Demo Mode',
      online ? 'success' : 'warning'
    );
  }, [refreshData, session, t.connectingServer, toast]);

  const unreadCount = useMemo(() => {
    if (!session) return 0;
    return notifications.filter(
      (n) => !n.readBy?.includes('__local__') && !n.readBy?.includes(session.mobile)
    ).length;
  }, [notifications, session]);

  const bagCount = useMemo(
    () => bagItems.reduce((sum, item) => sum + item.quantity, 0),
    [bagItems]
  );

  const handleAddToBag = (product: Product) => {
    setBagItems((prev) => {
      const idx = prev.findIndex((item) => item.product.id === product.id);
      if (idx >= 0) {
        return prev.map((item, i) =>
          i === idx ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    toast(`Added "${product.name}" to Bag`, 'success');
  };

  const handleUpdateBagQty = (productId: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveBagItem = (productId: string) => {
    setBagItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleBagCheckout = async () => {
    if (!session || bagItems.length === 0) return;
    for (const item of bagItems) {
      for (let i = 0; i < item.quantity; i += 1) {
        await createOrder({
          product: item.product,
          customerMobile: session.mobile,
          isVip: session.isVip,
        });
      }
      addRecentWatch(item.product.id);
    }
    const totalCount = bagItems.reduce((s, i) => s + i.quantity, 0);
    setBagItems([]);
    await refreshData(session);
    toast(
      `${totalCount} order${totalCount > 1 ? 's' : ''} placed! SMS alert sent to +91 ${session.mobile}.`,
      'success'
    );
  };

  const handleShareApp = () => {
    const url = `${window.location.origin}${window.location.pathname}`;
    setSharePayload({
      title: `${t.brand} — ${t.tagline}`,
      text: t.shareGalleryText,
      url,
    });
  };

  const handleShareProduct = (product: Product) => {
    const url = `${window.location.origin}${window.location.pathname}?product=${encodeURIComponent(product.id)}`;
    setSharePayload({
      title: `${product.name} — ${t.brand}`,
      text: `${product.name} (${product.shop}) — ₹${Math.round(product.price).toLocaleString('en-IN')} · ${t.brand}`,
      url,
      product,
    });
  };

  const handleOrderProduct = async (product: Product, note?: string) => {
    if (!session) return;
    const order = await createOrder({
      product,
      customerMobile: session.mobile,
      isVip: session.isVip,
      note,
    });
    const nextRecent = addRecentWatch(product.id);
    setRecentIds(nextRecent);
    await refreshData(session);
    toast(
      `Order ${order.id} placed! SMS alert sent to +91 ${session.mobile}.`,
      'success'
    );
  };

  const handleRecordView = (productId: string) => {
    const nextRecent = addRecentWatch(productId);
    setRecentIds(nextRecent);
  };

  const handleActivateVip = async () => {
    if (!session) return;
    const res = await activateUserVip(session.mobile);
    const updated: AuthSession = { ...session, isVip: res.isVip, vipExpiry: res.expiry };
    setSession(updated);
    await refreshData(updated);
    toast('Pixora VIP Gold activated! 15% discount applied everywhere.', 'success');
  };

  const handleAddProduct = async (input: Omit<Product, 'id'>) => {
    await createProduct({
      name: input.name,
      category: input.category,
      price: input.price,
      shop: input.shop,
      wallColor: input.wallColor,
      description: input.description,
      image: input.image,
    });
    await refreshData(session);
    toast(`Added "${input.name}" to catalog`, 'success');
  };

  const handleUpdateProduct = async (
    id: string,
    patch: Partial<
      Pick<Product, 'name' | 'category' | 'price' | 'shop' | 'wallColor' | 'description' | 'image'>
    >
  ) => {
    await updateProduct(id, patch);
    await refreshData(session);
    toast('Product updated live', 'success');
  };

  const handleDeleteProduct = async (id: string) => {
    await deleteProduct(id);
    await refreshData(session);
    toast('Product removed from catalog', 'info');
  };

  const handleCreateShop = (input: Omit<Shop, 'id'>) => {
    const next = createShop(input);
    setShops(next);
    toast(`Added shop "${input.name}"`, 'success');
  };

  const handleUpdateShop = (updated: Shop) => {
    const next = updateShop(updated);
    setShops(next);
    toast(`Updated "${updated.name}"`, 'success');
  };

  const handleDeleteShop = (id: string) => {
    const next = deleteShop(id);
    setShops(next);
    toast('Partner shop removed', 'info');
  };

  const handleSaveSiteSettings = (next: SiteSettings) => {
    const saved = saveSiteSettings(next);
    setSiteSettings(saved);
    toast('Support contact settings saved', 'success');
  };

  const handleUpdateAdminCreds = (next: AdminCredentials) => {
    const saved = saveAdminCredentials(next);
    setSession((prev) => (prev ? { ...prev, adminId: saved.adminId } : prev));
    toast(`Admin login updated (ID: ${saved.adminId})`, 'success');
  };

  const handleUpdateOrderStatus = async (id: string, status: OrderStatus) => {
    await updateOrderStatus(id, status);
    await refreshData(session);
    toast(`Order ${id} updated to ${status}`, 'success');
  };

  const handleBroadcast = async (title: string, message: string) => {
    await pushNotification(title, message);
    await refreshData(session);
    toast('Broadcast sent to all users', 'success');
  };

  const handleAddReview = async (params: {
    shop: string;
    rating: number;
    comment: string;
    mediaFile?: File | null;
    mediaPreviewUrl?: string;
    mediaType?: 'image' | 'video';
  }) => {
    if (!session) return;
    await createReview({
      shop: params.shop,
      mobile: session.mobile,
      rating: params.rating,
      comment: params.comment,
      mediaFile: params.mediaFile,
      mediaPreviewUrl: params.mediaPreviewUrl,
      mediaType: params.mediaType,
    });
    await refreshData(session);
    toast('Thank you! Your review is now live.', 'success');
  };

  const handleCreateBooking = async (input: Omit<WeddingBooking, 'id' | 'createdAt'>) => {
    const booking = createWeddingBooking(input);
    await refreshData(session);
    toast(`Wedding booking ${booking.id} confirmed! SMS alert sent.`, 'success');
    return booking;
  };

  const handleMarkAllRead = () => {
    if (!session) return;
    markAllNotificationsRead(
      session.mobile,
      notifications.map((n) => n.id)
    );
    setNotifications((prev) =>
      prev.map((n) => ({
        ...n,
        readBy: Array.from(new Set([...(n.readBy || []), '__local__', session.mobile])),
      }))
    );
  };

  const handleSignOut = () => {
    setSession(null);
    setBagItems([]);
    setAuthScreen('landing');
    setActiveView('home');
    setNotifDrawerOpen(false);
    setBagDrawerOpen(false);
    toast('Signed out safely', 'info');
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  const toggleLang = () => setLang((prev) => (prev === 'en' ? 'ta' : 'en'));

  const StatusStrip =
    apiMode === 'checking' && isLoadingInitial ? (
      <div className="mb-5 flex items-center gap-2.5 rounded-[10px] border border-p-border bg-white dark:bg-p-surface px-4 py-2.5 text-xs text-p-muted">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-p-accent shrink-0" />
        <span>{t.connectingServer}</span>
      </div>
    ) : apiMode === 'local' ? (
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-p-accent/30 bg-p-accent/10 px-4 py-2 text-xs text-p-accent dark:text-p-accent-soft sm:hidden">
        <span className="font-medium">{t.localDemoMode} — All features active</span>
        <button
          type="button"
          onClick={handleRetryLive}
          className="inline-flex items-center gap-1 font-semibold underline"
        >
          <RefreshCw className="h-3 w-3" />
          <span>{t.retryConnection}</span>
        </button>
      </div>
    ) : null;

  return (
    <>
      {!session ? (
        authScreen === 'landing' ? (
          <LandingPage
            shops={shops}
            siteSettings={siteSettings}
            onGetStarted={() => setAuthScreen('login')}
            lang={lang}
            onToggleLang={toggleLang}
            theme={theme}
            onToggleTheme={toggleTheme}
            palette={palette}
            onSelectPalette={setPalette}
          />
        ) : (
          <LoginPage
            onBack={() => setAuthScreen('landing')}
            onAuthenticated={(nextSession) => {
              setSession(nextSession);
              setActiveView('home');
            }}
            lang={lang}
            onToggleLang={toggleLang}
            theme={theme}
            onToggleTheme={toggleTheme}
            palette={palette}
            onSelectPalette={setPalette}
            onToast={toast}
          />
        )
      ) : session.role === 'admin' ? (
        <AdminDashboard
          session={session}
          shops={shops}
          products={products}
          allOrders={allOrders}
          reviewCount={reviews.length}
          siteSettings={siteSettings}
          lang={lang}
          onToggleLang={toggleLang}
          theme={theme}
          onToggleTheme={toggleTheme}
          palette={palette}
          onSelectPalette={setPalette}
          onAddProduct={handleAddProduct}
          onUpdateProduct={handleUpdateProduct}
          onDeleteProduct={handleDeleteProduct}
          onCreateShop={handleCreateShop}
          onUpdateShop={handleUpdateShop}
          onDeleteShop={handleDeleteShop}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onBroadcast={handleBroadcast}
          onSaveSiteSettings={handleSaveSiteSettings}
          onUpdateAdminCreds={handleUpdateAdminCreds}
          onSignOut={handleSignOut}
          onToast={toast}
          apiMode={apiMode}
          onRetryLive={handleRetryLive}
        />
      ) : (
        <AppShell
          session={session}
          activeView={activeView}
          onNavigate={setActiveView}
          unreadCount={unreadCount}
          onOpenNotifications={() => setNotifDrawerOpen(true)}
          bagCount={bagCount}
          onOpenBag={() => setBagDrawerOpen(true)}
          theme={theme}
          onToggleTheme={toggleTheme}
          palette={palette}
          onSelectPalette={setPalette}
          lang={lang}
          onSetLang={setLang}
          apiMode={apiMode}
          onRetryLive={handleRetryLive}
          onShareApp={handleShareApp}
        >
          {StatusStrip}

          {activeView === 'home' && (
            <HomeView
              products={products}
              session={session}
              lang={lang}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              recentIds={recentIds}
              onRecordView={handleRecordView}
              onOrderProduct={handleOrderProduct}
              onAddToBag={handleAddToBag}
              onShareProduct={handleShareProduct}
              onNavigate={setActiveView}
              photoSearchOpen={photoSearchOpen}
              onOpenPhotoSearch={() => setPhotoSearchOpen(true)}
              onClosePhotoSearch={() => setPhotoSearchOpen(false)}
              isLoading={isLoadingInitial && products.length === 0}
            />
          )}

          {activeView === 'shops' && (
            <ShopsView
              shops={shops}
              products={products}
              session={session}
              lang={lang}
              onOrderProduct={(p) => handleOrderProduct(p)}
              onShareProduct={handleShareProduct}
            />
          )}

          {activeView === 'wall-matcher' && (
            <WallDetectorView
              products={products}
              session={session}
              lang={lang}
              onOrderProduct={(p) => handleOrderProduct(p)}
            />
          )}

          {activeView === 'studio' && (
            <StudioView
              products={products}
              session={session}
              lang={lang}
              onOrderProduct={handleOrderProduct}
              onToast={toast}
            />
          )}

          {activeView === 'wedding' && (
            <WeddingView
              session={session}
              lang={lang}
              bookings={bookings}
              onCreateBooking={handleCreateBooking}
            />
          )}

          {activeView === 'reviews' && (
            <ReviewsView
              shops={shops}
              reviews={reviews}
              session={session}
              lang={lang}
              onAddReview={handleAddReview}
            />
          )}

          {activeView === 'vip' && (
            <VipView
              session={session}
              lang={lang}
              onActivateVip={handleActivateVip}
            />
          )}

          {(activeView === 'orders' || activeView === 'profile') && (
            <ProfileOrdersView
              mode={activeView}
              session={session}
              orders={orders}
              siteSettings={siteSettings}
              lang={lang}
              onNavigate={setActiveView}
              onSignOut={handleSignOut}
              onToast={toast}
            />
          )}
        </AppShell>
      )}

      {session && (
        <>
          <NotificationsDrawer
            open={notifDrawerOpen}
            onClose={() => setNotifDrawerOpen(false)}
            notifications={notifications}
            userMobile={session.mobile}
            lang={lang}
            onMarkAllRead={handleMarkAllRead}
          />
          <BagDrawer
            open={bagDrawerOpen}
            onClose={() => setBagDrawerOpen(false)}
            items={bagItems}
            session={session}
            onUpdateQty={handleUpdateBagQty}
            onRemoveItem={handleRemoveBagItem}
            onCheckout={handleBagCheckout}
          />
        </>
      )}

      <ShareModal
        payload={sharePayload}
        lang={lang}
        onClose={() => setSharePayload(null)}
        onToast={toast}
      />

      <ToastHost
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((item) => item.id !== id))}
      />
      <OfflineIndicator />
    </>
  );
}
