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
  pushNotification,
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

  // Live Render server wake-up state
  const [serverStatus, setServerStatus] = useState<'connecting' | 'ready' | 'error'>('connecting');
  const [serverError, setServerError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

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
      }, 4200);
    },
    []
  );

  const refreshData = useCallback(
    async (currentSession: AuthSession | null, isInitialBoot = false) => {
      if (isInitialBoot) {
        setServerStatus('connecting');
        setServerError(null);
      } else {
        setIsRefreshing(true);
      }

      setRecentIds(getRecentWatchIds());

      try {
        // Wake up Render backend with primary catalog request first
        const prodList = await fetchProducts();
        setProducts(prodList);
        setServerStatus('ready');
        setServerError(null);

        const [revRes, notifRes] = await Promise.allSettled([
          fetchReviews(),
          fetchNotifications(currentSession?.mobile),
        ]);
        if (revRes.status === 'fulfilled') setReviews(revRes.value);
        if (notifRes.status === 'fulfilled') setNotifications(notifRes.value);

        if (currentSession) {
          setBookings(fetchWeddingBookings(currentSession.mobile));
          if (currentSession.role === 'admin') {
            const adminOrdRes = await Promise.allSettled([fetchAllOrders()]);
            if (adminOrdRes[0].status === 'fulfilled') setAllOrders(adminOrdRes[0].value);
          } else {
            const userOrdRes = await Promise.allSettled([fetchUserOrders(currentSession.mobile)]);
            if (userOrdRes[0].status === 'fulfilled') setOrders(userOrdRes[0].value);
          }
        }
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Unable to connect to Pixora server right now.';
        if (isInitialBoot || products.length === 0) {
          setServerStatus('error');
          setServerError(msg);
        }
        toast(msg, 'error');
      } finally {
        setIsRefreshing(false);
      }
    },
    [products.length, toast]
  );

  useEffect(() => {
    refreshData(session, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (session) {
      refreshData(session, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.mobile, session?.role]);

  const unreadCount = useMemo(() => {
    if (!session) return 0;
    return notifications.filter(
      (n) => !n.readBy?.includes('__local__') && !n.readBy?.includes(session.mobile)
    ).length;
  }, [notifications, session]);

  const handleOrderProduct = async (product: Product, _note?: string) => {
    if (!session) return;
    try {
      const order = await createOrder({
        product,
        customerMobile: session.mobile,
        isVip: session.isVip,
      });
      const nextRecent = addRecentWatch(product.id);
      setRecentIds(nextRecent);
      const updatedOrders = await fetchUserOrders(session.mobile);
      setOrders(updatedOrders);
      toast(`Order ${order.id} placed with ${product.shop}!`, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to place order.';
      toast(msg, 'error');
      throw err;
    }
  };

  const handleRecordView = (productId: string) => {
    const nextRecent = addRecentWatch(productId);
    setRecentIds(nextRecent);
  };

  const handleActivateVip = async () => {
    if (!session) return;
    try {
      const res = await activateUserVip(session.mobile);
      const updated: AuthSession = { ...session, isVip: res.isVip, vipExpiry: res.expiry };
      setSession(updated);
      toast('Pixora VIP Gold activated! Enjoy 15% off every order.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to activate VIP membership.';
      toast(msg, 'error');
    }
  };

  const handleActivateAdminSub = async (plan: 'monthly' | 'yearly') => {
    if (!session) return;
    try {
      const res = await activateAdminSubscription(session.mobile, plan);
      const updated: AuthSession = {
        ...session,
        adminSubExpiry: res.expiry,
        adminSubPlan: res.plan,
      };
      setSession(updated);
      await refreshData(updated, false);
      toast(`${plan === 'yearly' ? 'Yearly' : 'Monthly'} Admin subscription unlocked!`, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to activate admin subscription.';
      toast(msg, 'error');
    }
  };

  const handleAddProduct = async (input: Omit<Product, 'id'>) => {
    try {
      await createProduct({
        name: input.name,
        category: input.category,
        price: input.price,
        shop: input.shop,
        wallColor: input.wallColor,
      });
      const prodList = await fetchProducts();
      setProducts(prodList);
      toast(`Added "${input.name}" to live catalog`, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to add product.';
      toast(msg, 'error');
    }
  };

  const handleUpdateProductPrice = async (id: string, price: number) => {
    try {
      await updateProductPrice(id, price);
      const prodList = await fetchProducts();
      setProducts(prodList);
      toast(`Updated price to ₹${price.toLocaleString('en-IN')}`, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update product price.';
      toast(msg, 'error');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      toast('Product removed from live catalog', 'info');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to delete product.';
      toast(msg, 'error');
    }
  };

  const handleUpdateOrderStatus = async (id: string, status: OrderStatus) => {
    try {
      await updateOrderStatus(id, status);
      const nextOrders = await fetchAllOrders();
      setAllOrders(nextOrders);
      toast(`Order ${id} updated to ${status}`, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update order status.';
      toast(msg, 'error');
    }
  };

  const handleBroadcast = async (_title: string, message: string) => {
    try {
      await pushNotification(message);
      const notifs = await fetchNotifications(session?.mobile);
      setNotifications(notifs);
      toast('Broadcast sent to all users', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to send broadcast.';
      toast(msg, 'error');
    }
  };

  const handleAddReview = async (params: {
    shop: string;
    rating: number;
    comment: string;
    mediaFile?: File | null;
  }) => {
    if (!session) return;
    try {
      await createReview({
        shop: params.shop,
        mobile: session.mobile,
        rating: params.rating,
        comment: params.comment,
        mediaFile: params.mediaFile,
      });
      const revList = await fetchReviews();
      setReviews(revList);
      toast('Thank you! Your review is now live.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to publish review.';
      toast(msg, 'error');
      throw err;
    }
  };

  const handleCreateBooking = async (input: Omit<WeddingBooking, 'id' | 'createdAt'>) => {
    const booking = createWeddingBooking(input);
    setBookings(fetchWeddingBookings(session?.mobile));
    toast(`Wedding booking ${booking.id} confirmed!`, 'success');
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
    setOrders([]);
    setAllOrders([]);
    setAuthScreen('landing');
    setActiveView('home');
    setNotifDrawerOpen(false);
    toast('Signed out safely', 'info');
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  const toggleLang = () => setLang((prev) => (prev === 'en' ? 'ta' : 'en'));

  // Non-blocking friendly Render wake-up status strip inside authenticated views
  const ServerBanner =
    serverStatus === 'connecting' ? (
      <div className="mb-5 flex items-center gap-3 rounded-2xl border border-violet-500/25 bg-violet-500/10 px-4 py-3 text-xs sm:text-sm text-violet-800 dark:text-violet-200">
        <Loader2 className="h-4 w-4 animate-spin shrink-0" />
        <div className="min-w-0">
          <p className="font-semibold">{t.connectingServer}</p>
          <p className="text-[11px] opacity-80">{t.connectingHint}</p>
        </div>
      </div>
    ) : serverStatus === 'error' ? (
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-700 dark:text-rose-200">
        <p className="font-medium">{serverError || 'Unable to reach Pixora backend.'}</p>
        <button
          type="button"
          onClick={() => refreshData(session, true)}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white hover:bg-rose-700 whitespace-nowrap shrink-0"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>{t.retryConnection}</span>
        </button>
      </div>
    ) : isRefreshing ? (
      <div className="mb-4 flex items-center gap-2 text-xs text-slate-500 dark:text-[#9AA3B2]">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        <span>Syncing with Pixora server...</span>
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
        >
          {ServerBanner}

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
              isLoading={serverStatus === 'connecting'}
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
