import React, { useState } from 'react';
import {
  Bell,
  ChevronDown,
  Compass,
  HelpCircle,
  Moon,
  Package,
  Share2,
  ShoppingBag,
  Store,
  Sun,
  User,
  Wand2,
} from 'lucide-react';
import { useT } from '../i18n/translations';
import { ApiMode } from '../services/api';
import { AppView, AuthSession, ColorPalette, Language, ThemeMode } from '../types/pixora';
import { PalettePicker } from './PalettePicker';

interface AppShellProps {
  session: AuthSession;
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  unreadCount: number;
  onOpenNotifications: () => void;
  bagCount: number;
  onOpenBag: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  palette: ColorPalette;
  onSelectPalette: (palette: ColorPalette) => void;
  lang: Language;
  onSetLang: (lang: Language) => void;
  apiMode: ApiMode;
  onRetryLive: () => void;
  onShareApp: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  session,
  activeView,
  onNavigate,
  unreadCount,
  onOpenNotifications,
  bagCount,
  onOpenBag,
  theme,
  onToggleTheme,
  palette,
  onSelectPalette,
  lang,
  onSetLang,
  apiMode,
  onRetryLive,
  onShareApp,
  children,
}) => {
  const t = useT(lang);
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const isToolsGroup =
    activeView === 'studio' || activeView === 'wall-matcher' || activeView === 'reviews';

  const primaryTabs: Array<{ id: AppView; label: string; active: boolean }> = [
    { id: 'home', label: t.navHome, active: activeView === 'home' },
    { id: 'shops', label: t.navShops, active: activeView === 'shops' },
    { id: 'studio', label: t.navStudio, active: isToolsGroup },
    { id: 'wedding', label: t.navWedding, active: activeView === 'wedding' },
    { id: 'vip', label: t.navVip, active: activeView === 'vip' },
  ];

  const mobileTabs: Array<{
    id: AppView;
    label: string;
    active: boolean;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'home', label: t.navHome, active: activeView === 'home', icon: Compass },
    { id: 'shops', label: t.navShops, active: activeView === 'shops', icon: Store },
    { id: 'studio', label: t.navStudio, active: isToolsGroup, icon: Wand2 },
    { id: 'orders', label: t.navOrders, active: activeView === 'orders', icon: Package },
    { id: 'profile', label: t.navProfile, active: activeView === 'profile', icon: User },
  ];

  return (
    <div className="flex min-h-dvh flex-col bg-p-bg text-p-text dark:bg-p-bg dark:text-p-text">
      {/* Two-Tier Sticky Navigation */}
      <header className="sticky top-0 z-30 pixora-glass-bar border-b border-p-border">
        {/* Tier 1: Primary Bar */}
        <div className="mx-auto flex h-14 sm:h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-2xl font-bold tracking-tight text-p-text whitespace-nowrap shrink-0"
          >
            {t.brand}
          </button>

          <nav
            className="hidden md:flex items-center gap-8 h-full"
            aria-label="Primary navigation"
          >
            {primaryTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigate(tab.id)}
                className={`relative flex h-full items-center text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  tab.active
                    ? 'text-p-text'
                    : 'text-p-muted hover:text-p-text'
                }`}
              >
                <span>{tab.label}</span>
                {tab.active && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-p-accent"
                    aria-hidden="true"
                  />
                )}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="inline-flex h-9 items-center gap-2 rounded-full bg-p-accent hover:bg-p-accent-hover px-4 text-xs sm:text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
          >
            <User className="h-3.5 w-3.5 shrink-0" />
            <span>{session.role === 'admin' ? t.navAdmin : t.navProfile}</span>
          </button>
        </div>

        {/* Tier 2: Slim Secondary Utility Bar */}
        <div className="border-t border-p-border bg-p-bar/65 dark:bg-p-surface/75">
          <div className="mx-auto flex h-9 sm:h-10 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 text-xs">
            {/* Left utility group */}
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              {/* Language dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setLangMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-1 text-p-muted hover:text-p-text font-medium whitespace-nowrap shrink-0"
                  aria-label="Select language"
                >
                  <span>{lang === 'en' ? 'English' : 'தமிழ்'}</span>
                  <ChevronDown className="h-3 w-3 opacity-75" />
                </button>
                {langMenuOpen && (
                  <>
                    <button
                      type="button"
                      className="fixed inset-0 z-40"
                      aria-label="Close language menu"
                      onClick={() => setLangMenuOpen(false)}
                    />
                    <div className="absolute left-0 top-full z-50 mt-2 w-28 overflow-hidden rounded-xl border border-p-border bg-white dark:bg-p-surface py-1 shadow-lg">
                      <button
                        type="button"
                        onClick={() => {
                          onSetLang('en');
                          setLangMenuOpen(false);
                        }}
                        className={`block w-full px-3 py-1.5 text-left text-xs ${
                          lang === 'en'
                            ? 'font-semibold text-p-accent'
                            : 'text-p-muted hover:bg-black/5 dark:hover:bg-white/5'
                        }`}
                      >
                        English
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSetLang('ta');
                          setLangMenuOpen(false);
                        }}
                        className={`block w-full px-3 py-1.5 text-left text-xs ${
                          lang === 'ta'
                            ? 'font-semibold text-p-accent'
                            : 'text-p-muted hover:bg-black/5 dark:hover:bg-white/5'
                        }`}
                      >
                        தமிழ்
                      </button>
                    </div>
                  </>
                )}
              </div>

              <span className="h-3 w-[1px] bg-p-border shrink-0" aria-hidden="true" />

              {/* Light / Dark theme toggle */}
              <button
                type="button"
                onClick={onToggleTheme}
                className="inline-flex items-center gap-1.5 text-p-muted hover:text-p-text font-medium whitespace-nowrap shrink-0"
                aria-label="Toggle color theme"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-3.5 w-3.5" />
                    <span className="hidden xs:inline sm:inline">Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" />
                    <span className="hidden xs:inline sm:inline">Dark</span>
                  </>
                )}
              </button>

              <span className="h-3 w-[1px] bg-p-border shrink-0" aria-hidden="true" />

              {/* Color Palette switcher */}
              <PalettePicker
                palette={palette}
                onSelectPalette={onSelectPalette}
                lang={lang}
                compact
              />

              <span className="hidden sm:block h-3 w-[1px] bg-p-border shrink-0" aria-hidden="true" />

              {/* Live Backend / Demo Mode pill */}
              {apiMode === 'live' ? (
                <span className="hidden sm:inline-flex items-center rounded-full border border-p-accent/40 bg-p-accent/10 px-2.5 py-0.5 text-[11px] font-medium text-p-accent dark:text-p-accent-soft whitespace-nowrap shrink-0">
                  {t.liveMode}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={onRetryLive}
                  title="Tap to retry live backend connection"
                  className="hidden sm:inline-flex items-center rounded-full border border-p-accent/35 bg-p-accent/10 px-2.5 py-0.5 text-[11px] font-medium text-p-accent dark:text-p-accent-soft hover:bg-p-accent/20 whitespace-nowrap shrink-0 transition-colors"
                >
                  {apiMode === 'checking' ? 'Connecting…' : t.localDemoMode}
                </button>
              )}
            </div>

            {/* Right utility group */}
            <div className="flex items-center gap-3 sm:gap-5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="hidden sm:inline-flex items-center gap-1 text-p-muted hover:text-p-text font-medium whitespace-nowrap shrink-0"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span>{t.help}</span>
              </button>

              <button
                type="button"
                onClick={onShareApp}
                aria-label={t.share}
                className="inline-flex items-center gap-1 text-p-muted hover:text-p-text font-medium whitespace-nowrap shrink-0"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.share}</span>
              </button>

              <button
                type="button"
                onClick={onOpenNotifications}
                className="relative inline-flex items-center gap-1 text-p-muted hover:text-p-text font-medium whitespace-nowrap shrink-0"
                aria-label={t.notificationsTitle}
              >
                <Bell className="h-3.5 w-3.5" />
                {unreadCount > 0 && (
                  <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-p-accent px-1 text-[10px] font-semibold text-white tabular-nums">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenBag}
                className="inline-flex items-center gap-1.5 text-p-text hover:text-p-accent dark:hover:text-p-accent-soft font-medium whitespace-nowrap shrink-0"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span className="tabular-nums">Bag ({bagCount})</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 pb-24 sm:px-6 sm:py-9 lg:px-8 lg:pb-14">
        {/* Clean inline sub-navigation when inside Tools group */}
        {isToolsGroup && (
          <div className="mb-7 flex flex-wrap items-center gap-6 border-b border-p-border pb-3 text-sm">
            {[
              { id: 'studio' as AppView, label: 'AI Pencil Art & Collage' },
              { id: 'wall-matcher' as AppView, label: 'AI Wall Frame Matcher' },
              { id: 'reviews' as AppView, label: 'Studio Reviews' },
            ].map((sub) => {
              const active = activeView === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => onNavigate(sub.id)}
                  className={`relative pb-3 -mb-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-p-text'
                      : 'text-p-muted hover:text-p-text'
                  }`}
                >
                  {sub.label}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-p-accent" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {children}
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 items-center border-t border-p-border pixora-glass-bar h-[58px] pb-safe md:hidden"
        aria-label="Mobile navigation"
      >
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-1 transition-colors ${
                tab.active
                  ? 'text-p-accent dark:text-p-accent-soft'
                  : 'text-p-muted'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="text-[10px] font-medium tracking-tight whitespace-nowrap truncate max-w-[68px]">
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
