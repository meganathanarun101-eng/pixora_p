import React from 'react';
import {
  ArrowRight,
  Camera,
  Crown,
  Languages,
  MapPin,
  Moon,
  Palette,
  PenTool,
  Sun,
} from 'lucide-react';
import { HERO_IMAGE, SEED_SHOPS } from '../data/seed';
import { useT } from '../i18n/translations';
import { Language, ThemeMode } from '../types/pixora';
import { PWAInstallButton } from './PWAInstallButton';

interface LandingPageProps {
  onGetStarted: () => void;
  lang: Language;
  onToggleLang: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onGetStarted,
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
}) => {
  const t = useT(lang);

  return (
    <div className="min-h-dvh bg-[#F6F7FB] text-[#0F172A] dark:bg-[#0B0D14] dark:text-[#F4F6FA] transition-colors">
      {/* Slim 3-zone Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-white/8 pixora-glass-bar">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="font-display text-2xl font-bold tracking-tight whitespace-nowrap shrink-0"
          >
            <span className="pixora-text-gradient">{t.brand}</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-[#9AA3B2]">
            <a href="#features" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              {t.navStudio}
            </a>
            <a href="#studios" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              {t.navShops}
            </a>
            <a href="#wedding-strip" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              {t.navWedding}
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 whitespace-nowrap shrink-0"
              aria-label="Switch language"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{lang === 'en' ? 'தமிழ்' : 'EN'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 shrink-0"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onGetStarted}
              className="inline-flex h-10 items-center gap-2 rounded-xl pixora-gradient px-4 text-xs sm:text-sm font-semibold text-white shadow-md shadow-[#FF4B91]/20 transition-transform hover:opacity-95 active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <span>{t.getStarted}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          </div>
        </div>
      </header>

      {/* Split Hero */}
      <main id="top" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <section className="grid grid-cols-1 items-stretch gap-10 py-10 sm:py-14 lg:grid-cols-12 lg:gap-12 lg:py-16">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-semibold tracking-wide text-[#E11D48] dark:text-[#FF4B91]">
              Edappadi · Salem · Erode, Tamil Nadu
            </p>
            <h1
              className="mt-4 font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.5rem]"
              style={{ textWrap: 'balance' }}
            >
              <span className="pixora-text-gradient">{t.heroHeadline}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-[#9AA3B2]">
              {t.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onGetStarted}
                className="inline-flex h-12 items-center gap-2.5 rounded-2xl pixora-gradient px-7 text-sm font-semibold text-white shadow-lg shadow-[#8B5CF6]/25 transition-transform hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <span>{t.getStarted}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <PWAInstallButton className="h-12 px-5 text-sm rounded-2xl" />
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-slate-200 dark:border-white/10 pt-6">
              <div>
                <p className="font-display text-xl font-semibold text-slate-900 dark:text-white tabular-nums sm:text-2xl">
                  500+
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9AA3B2]">Custom Frames</p>
              </div>
              <div>
                <p className="font-display text-xl font-semibold text-slate-900 dark:text-white tabular-nums sm:text-2xl">
                  4.8★
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9AA3B2]">Rated Studios</p>
              </div>
              <div>
                <p className="font-display text-xl font-semibold text-slate-900 dark:text-white tabular-nums sm:text-2xl">
                  Instant
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9AA3B2]">AI Sketch &amp; Wall</p>
              </div>
            </div>
          </div>

          {/* Right Bento Grid Preview */}
          <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:col-span-6">
            <div className="col-span-2 relative min-h-[240px] sm:min-h-[290px] overflow-hidden rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-xl">
              <img
                src={HERO_IMAGE}
                alt="Pixora curated custom frames and ocean resin wall clock gallery"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
                <div>
                  <p className="text-xs text-white/75">Gallery Collection · A1 Frame Studio</p>
                  <p className="mt-0.5 font-display text-lg font-semibold sm:text-xl">
                    Royal Gold Teak &amp; Ocean Resin
                  </p>
                </div>
                <span className="text-sm font-semibold tabular-nums text-[#FDE047] shrink-0">
                  From ₹599
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onGetStarted}
              className="pixora-card group flex flex-col justify-between rounded-3xl p-5 text-left transition-transform hover:-translate-y-0.5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#E11D48]/10 text-[#E11D48] dark:bg-[#FF4B91]/15 dark:text-[#FF4B91]">
                <Palette className="h-5 w-5" />
              </div>
              <div className="mt-5">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  AI Wall Frame Matcher
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-[#9AA3B2]">
                  Analyze room tones and preview frames live on your wall photo.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onGetStarted}
              className="pixora-card group flex flex-col justify-between rounded-3xl p-5 text-left transition-transform hover:-translate-y-0.5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#7C3AED]/10 text-[#7C3AED] dark:bg-[#8B5CF6]/15 dark:text-[#A78BFA]">
                <PenTool className="h-5 w-5" />
              </div>
              <div className="mt-5">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  AI Pencil Art Studio
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-[#9AA3B2]">
                  Convert portraits to graphite sketches and build photo collages.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onGetStarted}
              className="pixora-card group flex flex-col justify-between rounded-3xl p-5 text-left transition-transform hover:-translate-y-0.5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Camera className="h-5 w-5" />
              </div>
              <div className="mt-5">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Wedding Pre-Booking
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-[#9AA3B2]">
                  Candid crews, drone coverage &amp; framed keepsake albums.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onGetStarted}
              className="pixora-card group flex flex-col justify-between rounded-3xl p-5 text-left transition-transform hover:-translate-y-0.5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-[#FDE047]">
                <Crown className="h-5 w-5" />
              </div>
              <div className="mt-5">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  VIP Membership QR
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-[#9AA3B2]">
                  Instant UPI upgrade for 15% off every order &amp; free delivery.
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* Differentiators strip */}
        <section
          id="features"
          className="border-t border-slate-200 dark:border-white/10 py-14"
        >
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-[#9AA3B2]">01. Hyperlocal Craft</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-slate-900 dark:text-white">
                Direct from Tamil Nadu artisans
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#9AA3B2]">
                Browse live catalogs and contact shop owners directly in Edappadi, Salem, and Erode with transparent INR pricing.
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-[#9AA3B2]">02. On-Device AI Preview</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-slate-900 dark:text-white">
                Match walls &amp; sketch portraits
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#9AA3B2]">
                Test frames over your actual wall photo and preview graphite pencil art sketches before placing a single order.
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-[#9AA3B2]">03. End-to-End Occasions</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-slate-900 dark:text-white">
                Frames, gifts &amp; wedding shoots
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#9AA3B2]">
                Track custom gift orders step-by-step and pre-book full candid + drone wedding teams with instant confirmation.
              </p>
            </div>
          </div>
        </section>

        {/* Partner Studios Strip */}
        <section id="studios" className="border-t border-slate-200 dark:border-white/10 py-14">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-3xl font-semibold text-slate-900 dark:text-white">
                Verified Partner Studios
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-[#9AA3B2]">
                Handpicked local craftsmen powering custom orders across the region.
              </p>
            </div>
            <button
              type="button"
              onClick={onGetStarted}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E11D48] dark:text-[#FF4B91] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Explore full directory</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {SEED_SHOPS.map((shop) => (
              <div
                key={shop.id}
                className="pixora-card overflow-hidden rounded-3xl transition-transform hover:-translate-y-0.5"
              >
                <div
                  className="relative h-36 p-5 flex flex-col justify-end"
                  style={{ backgroundImage: shop.bannerGradient }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
                  <div className="relative flex items-end justify-between text-white">
                    <div>
                      <p className="font-display text-xl font-semibold">{shop.name}</p>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-white/80">
                        <MapPin className="h-3 w-3" />
                        {shop.city}
                      </p>
                    </div>
                    <span className="text-xs font-semibold tabular-nums text-[#FDE047]">
                      {shop.rating.toFixed(1)}★
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-[#9AA3B2] line-clamp-2">
                    {shop.bio}
                  </p>
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    {shop.categories.join(' · ')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Wedding CTA Strip */}
        <section
          id="wedding-strip"
          className="mb-16 overflow-hidden rounded-3xl pixora-gradient p-8 sm:p-10 text-white shadow-xl"
        >
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-white/85">Wedding Photography · 2026–2027</p>
              <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
                Pre-book your wedding team starting at ₹25,000
              </h2>
              <p className="mt-2 text-sm text-white/90">
                Candid photography, 4K highlight films, drone aerials, and heirloom gold-teak framed portraits delivered across Tamil Nadu.
              </p>
            </div>
            <button
              type="button"
              onClick={onGetStarted}
              className="inline-flex h-12 items-center gap-2 rounded-2xl bg-white px-6 text-sm font-semibold text-[#0F172A] shadow-md transition-transform hover:-translate-y-0.5 whitespace-nowrap shrink-0"
            >
              <span>{t.getStarted}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-white/10 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 dark:text-[#9AA3B2] sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Pixora Tamil Nadu. Custom Frames, Resin Art &amp; Gifts.</p>
          <p>support@pixoraapp.in · +91 98765 00000</p>
        </div>
      </footer>
    </div>
  );
};
