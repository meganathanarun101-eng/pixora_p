import React, { useState } from 'react';
import {
  Bell,
  Camera,
  ChevronLeft,
  ChevronRight,
  Crown,
  HeartHandshake,
  Home,
  Languages,
  LogOut,
  Moon,
  Package,
  Palette,
  PenTool,
  RefreshCw,
  Search,
  Star,
  Store,
  Sun,
  User,
} from 'lucide-react';
import { useT } from '../i18n/translations';
import { ApiMode } from '../services/api';
import { AppView, AuthSession, Language, ThemeMode } from '../types/pixora';
import { PWAInstallButton } from './PWAInstallButton';

interface AppShellProps {
  session: AuthSession;
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenPhotoSearch: () => void;
  unreadCount: number;
  onOpenNotifications: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  lang: Language;
  onToggleLang: () => void;
  onSignOut: () => void;
  apiMode: ApiMode;
  onRetryLive: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  session,
  activeView,
  onNavigate,
  searchQuery,
  onSearchChange,
  onOpenPhotoSearch,
  unreadCount,
  onOpenNotifications,
  theme,
  onToggleTheme,
  lang,
  onToggleLang,
  onSignOut,
  apiMode,
  onRetryLive,
  children,
}) => {
  const t = useT(lang);
  const [collapsed, setCollapsed] = useState(false);

  const navItems: Array<{ id: AppView; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'shops', label: t.navShops, icon: Store },
    { id: 'wall-matcher', label: t.navWallMatcher, icon: Palette },
    { id: 'studio', label: t.navStudio, icon: PenTool },
    { id: 'wedding', label: t.navWedding, icon: HeartHandshake },
    { id: 'reviews', label: t.navReviews, icon: Star },
    { id: 'vip', label: t.navVip, icon: Crown },
    { id: 'orders', label: t.navOrders, icon: Package },
    { id: 'profile', label: t.navProfile, icon: User },
  ];

  const mobileTabs: Array<{ id: AppView; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'shops', label: t.navShops, icon: Store },
    { id: 'studio', label: t.navStudio, icon: PenTool },
    { id: 'orders', label: t.navOrders, icon: Package },
    { id: 'profile', label: t.navProfile, icon: User },
  ];

  const handleSearchFocus = () => {
    if (activeView !== 'home') {
      onNavigate('home');
    }
  };

  return (
    <div className="flex min-h-dvh bg-[#F6F7FB] text-[#0F172A] dark:bg-[#0B0D14] dark:text-[#F4F6FA]">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col sticky top-0 h-dvh shrink-0 border-r border-slate-200/80 dark:border-white/8 bg-white/80 dark:bg-[#0E111A]/95 backdrop-blur-xl transition-[width] duration-200 ${
          collapsed ? 'w-[76px]' : 'w-[244px]'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-4 border-b border-slate-200/80 dark:border-white/8">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-2xl font-bold tracking-tight whitespace-nowrap shrink-0 overflow-hidden"
          >
            <span className="pixora-text-gradient">{collapsed ? 'P' : t.brand}</span>
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 shrink-0"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                title={collapsed ? item.label : undefined}
                className={`flex w-full h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-all whitespace-nowrap shrink-0 ${
                  active
                    ? 'pixora-gradient text-white shadow-md shadow-[#8B5CF6]/20'
                    : 'text-slate-600 dark:text-[#9AA3B2] hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200/80 dark:border-white/8 p-3 space-y-2">
          {!collapsed && <PWAInstallButton className="w-full" />}
          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full h-10 items-center justify-center gap-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-[#9AA3B2] hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 transition-colors whitespace-nowrap"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>{t.signOut}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Bar (compact 52px mobile / 64px desktop) */}
        <header className="sticky top-0 z-30 flex h-[54px] lg:h-16 items-center gap-3 border-b border-slate-200/80 dark:border-white/8 pixora-glass-bar px-3 sm:px-6">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-xl font-bold pixora-text-gradient whitespace-nowrap shrink-0 lg:hidden"
          >
            {t.brand}
          </button>

          {/* Search + Photo Search trigger */}
          <div className="relative flex min-w-0 flex-1 items-center max-w-xl">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onFocus={handleSearchFocus}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (activeView !== 'home') onNavigate('home');
              }}
              placeholder={t.searchPlaceholder}
              className="h-9 lg:h-10 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141824] pl-9 pr-10 text-xs sm:text-sm outline-none transition-colors focus:border-[#E11D48] dark:focus:border-[#FF4B91] placeholder:text-slate-400"
            />
            <button
              type="button"
              onClick={onOpenPhotoSearch}
              className="absolute right-1 flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#E11D48] dark:hover:bg-white/10 dark:hover:text-[#FF4B91]"
              title={t.photoSearch}
              aria-label={t.photoSearch}
            >
              <Camera className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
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
              onClick={onOpenNotifications}
              className="relative flex h-9 w-9 lg:h-10 lg:w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10"
              aria-label={t.notificationsTitle}
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full pixora-gradient px-1 text-[10px] font-bold text-white tabular-nums">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex h-9 lg:h-10 items-center gap-1 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-2.5 sm:px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 whitespace-nowrap shrink-0"
              aria-label="Switch language"
            >
              <Languages className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{lang === 'en' ? 'தமிழ்' : 'EN'}</span>
              <span className="sm:hidden">{lang === 'en' ? 'த' : 'EN'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="flex h-9 w-9 lg:h-10 lg:w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className={`inline-flex h-9 lg:h-10 items-center gap-2 rounded-xl px-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                session.isVip
                  ? 'pixora-vip-gradient text-slate-950 shadow-sm'
                  : 'border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-800 dark:text-slate-100'
              }`}
              aria-label={t.navProfile}
            >
              {session.isVip ? <Crown className="h-3.5 w-3.5 shrink-0" /> : <User className="h-3.5 w-3.5 shrink-0" />}
              <span className="hidden md:inline tabular-nums">
                {session.isVip ? 'VIP' : `••${session.mobile.slice(-4)}`}
              </span>
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 pb-24 sm:px-6 sm:py-7 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Floating Bottom Tab Bar (60px height; combined with 54px top bar = 114px <= 15% of 844px) */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 items-center border-t border-slate-200/80 dark:border-white/10 pixora-glass-bar h-[60px] pb-safe lg:hidden"
        aria-label="Primary mobile navigation"
      >
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-1 transition-colors ${
                active ? 'text-[#E11D48] dark:text-[#FF4B91]' : 'text-slate-500 dark:text-[#9AA3B2]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap truncate max-w-[68px]">
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
