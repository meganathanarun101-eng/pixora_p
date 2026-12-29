import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { AppShell } from './components/AppShell';
import { HomeView } from './components/HomeView';
import { LandingPage } from './components/LandingPage';
import { LoginPage } from './components/LoginPage';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import { OfflineIndicator } from './components/PWAInstallButton';
import { ProfileOrdersView } from './components/ProfileOrdersView';
import { ReviewsView } from './components/ReviewsView';
import { ShopsView } from './components/ShopsView';
import { StudioView } from './components/StudioView';
import { ToastHost } from './components/ToastHost';
import { VipView } from './components/VipView';
import { WallDetectorView } from './components/WallDetectorView';
import { WeddingView } from './components/WeddingView';
import { useT } from './i18n/translations';
import {
  activateAdminSubscription,
  activateUserVip,
  addRecentWatch,
  ApiMode,
  createOrder,
  createProduct,
  createReview,
  createWeddingBooking,
  deleteProduct,
  fetchAllOrders,
  fetchNotifications,
  fetchProducts,
  fetchReviews,
  fetchUserOrders,
  fetchWeddingBookings,
  getRecentWatchIds,
  getShops,
  markAllNotificationsRead,
  probeLiveServer,
  pushNotification,
  subscribeApiMode,
  updateOrderStatus,
  updateProductPrice,
} from './services/api';
import {
  AppNotification,
  AppView,
  AuthSession,
  Language,
  Order,
  OrderStatus,
  Product,
  Review,
  Shop,
  ThemeMode,
  ToastMessage,
  WeddingBooking,
} from './types/pixora';

const THEME_KEY = 'pixora_theme_v1';
const LANG_KEY = 'pixora_lang_v1';
const SESSION_KEY = 'pixora_session_v1';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = window.localStorage.getItem(THEME_KEY);
    return saved === 'light' ? 'light' : 'dark';
  });

  const [lang, setLang] = useState<Language>(() => {
    const saved = window.localStorage.getItem(LANG_KEY);
    return saved === 'ta' ? 'ta' : 'en';
  });

  const [session, setSession] = useState<AuthSession | null>(() => {
    try {
      const raw = window.localStorage.getItem(SESSION_KEY);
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

  const [shops] = useState<Shop[]>(() => getShops());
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
    window.localStorage.setItem(THEME_KEY, theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#0B0D14' : '#F6F7FB');
    }
  }, [theme]);

  useEffect(() => {
    window.localStorage.setItem(LANG_KEY, lang);
  }, [lang]);

  useEffect(() => {
    if (session) {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(SESSION_KEY);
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
    setRecentIds(getRecentWatchIds());
    const [prodList, revList, notifList, allOrdList] = await Promise.all([
      fetchProducts(),
      fetchReviews(),
      fetchNotifications(currentSession?.mobile),
      fetchAllOrders(),
    ]);
    setProducts(prodList);
    setReviews(revList);
    setNotifications(notifList);
    setAllOrders(allOrdList);

    if (currentSession) {
      setBookings(fetchWeddingBookings(currentSession.mobile));
      const userOrders = await fetchUserOrders(currentSession.mobile);
      setOrders(userOrders);
    }
    setIsLoadingInitial(false);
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
        ? 'Connected to live Pixora backend!'
        : 'Backend still asleep — continuing in Local Demo Mode.',
      online ? 'success' : 'warning'
    );
  }, [refreshData, session, t.connectingServer, toast]);

  const unreadCount = useMemo(() => {
    if (!session) return 0;
    return notifications.filter(
      (n) => !n.readBy?.includes('__local__') && !n.readBy?.includes(session.mobile)
    ).length;
  }, [notifications, session]);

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

  const handleActivateAdminSub = async (plan: 'monthly' | 'yearly') => {
    if (!session) return;
    const res = await activateAdminSubscription(session.mobile, plan);
    const updated: AuthSession = {
      ...session,
      adminSubExpiry: res.expiry,
      adminSubPlan: res.plan,
    };
    setSession(updated);
    await refreshData(updated);
    toast(`${plan === 'yearly' ? 'Yearly' : 'Monthly'} Admin subscription unlocked!`, 'success');
  };

  const handleAddProduct = async (input: Omit<Product, 'id'>) => {
    await createProduct({
      name: input.name,
      category: input.category,
      price: input.price,
      shop: input.shop,
      wallColor: input.wallColor,
    });
    await refreshData(session);
    toast(`Added "${input.name}" to catalog`, 'success');
  };

  const handleUpdateProductPrice = async (id: string, price: number) => {
    await updateProductPrice(id, price);
    await refreshData(session);
    toast(`Updated price to ₹${price.toLocaleString('en-IN')}`, 'success');
  };

  const handleDeleteProduct = async (id: string) => {
    await deleteProduct(id);
    await refreshData(session);
    toast('Product removed from catalog', 'info');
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
    setAuthScreen('landing');
    setActiveView('home');
    setNotifDrawerOpen(false);
    toast('Signed out safely', 'info');
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  const toggleLang = () => setLang((prev) => (prev === 'en' ? 'ta' : 'en'));

  // Mobile-friendly compact mode strip shown when checking or in Local Demo Mode
  const StatusStrip =
    apiMode === 'checking' && isLoadingInitial ? (
      <div className="mb-4 flex items-center gap-2.5 rounded-2xl border border-violet-500/25 bg-violet-500/10 px-4 py-2.5 text-xs text-violet-800 dark:text-violet-200">
        <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
        <span className="font-medium">{t.connectingServer}</span>
      </div>
    ) : apiMode === 'local' ? (
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-800 dark:text-amber-200 md:hidden">
        <span className="font-semibold">{t.localDemoMode} — All features active</span>
        <button
          type="button"
          onClick={handleRetryLive}
          className="inline-flex items-center gap-1 font-bold underline"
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
            onGetStarted={() => setAuthScreen('login')}
            lang={lang}
            onToggleLang={toggleLang}
            theme={theme}
            onToggleTheme={toggleTheme}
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
          lang={lang}
          onToggleLang={toggleLang}
          theme={theme}
          onToggleTheme={toggleTheme}
          onActivateSub={handleActivateAdminSub}
          onAddProduct={handleAddProduct}
          onUpdateProductPrice={handleUpdateProductPrice}
          onDeleteProduct={handleDeleteProduct}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onBroadcast={handleBroadcast}
          onSignOut={handleSignOut}
          apiMode={apiMode}
          onRetryLive={handleRetryLive}
        />
      ) : (
        <AppShell
          session={session}
          activeView={activeView}
          onNavigate={setActiveView}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenPhotoSearch={() => {
            setActiveView('home');
            setPhotoSearchOpen(true);
          }}
          unreadCount={unreadCount}
          onOpenNotifications={() => setNotifDrawerOpen(true)}
          theme={theme}
          onToggleTheme={toggleTheme}
          lang={lang}
          onToggleLang={toggleLang}
          onSignOut={handleSignOut}
          apiMode={apiMode}
          onRetryLive={handleRetryLive}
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
              onNavigate={setActiveView}
              onToast={toast}
              photoSearchOpen={photoSearchOpen}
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
              lang={lang}
              onNavigate={setActiveView}
              onSignOut={handleSignOut}
              onToast={toast}
            />
          )}
        </AppShell>
      )}

      {session && (
        <NotificationsDrawer
          open={notifDrawerOpen}
          onClose={() => setNotifDrawerOpen(false)}
          notifications={notifications}
          userMobile={session.mobile}
          lang={lang}
          onMarkAllRead={handleMarkAllRead}
        />
      )}

      <ToastHost
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((item) => item.id !== id))}
      />
      <OfflineIndicator />
    </>
  );
}
