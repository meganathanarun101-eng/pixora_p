import React, { useState } from 'react';
import {
  ChevronDown,
  Crown,
  HelpCircle,
  LogOut,
  Mail,
  Package,
  Phone,
  Send,
  ShoppingBag,
} from 'lucide-react';
import { ORDER_STATUS_STEPS } from '../data/seed';
import { formatInr, translateStatus, useT } from '../i18n/translations';
import { createSupportQuery } from '../services/api';
import { AppView, AuthSession, Language, Order } from '../types/pixora';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileOrdersViewProps {
  mode: 'profile' | 'orders';
  session: AuthSession;
  orders: Order[];
  lang: Language;
  onNavigate: (view: AppView) => void;
  onSignOut: () => void;
  onToast: (message: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}

const FAQS = [
  {
    q: 'What standard frame sizes are available?',
    a: 'Partner studios stock 8×12, 12×18 (A3), 16×24, and custom panoramic teak sizes. Add your exact wall measurements in the customization note during order placement.',
  },
  {
    q: 'How long does delivery take in Tamil Nadu?',
    a: 'Ready frames ship within 24–48 hours across Edappadi, Salem, and Erode. Custom resin clocks and framed pencil sketches take 3–5 working days to cure and inspect.',
  },
  {
    q: 'Can I preview my gift before paying?',
    a: 'Yes — use our AI Wall Frame Matcher to preview frame styles on your room wall and our AI Pencil Sketch Studio to download a free instant preview before ordering.',
  },
];

export const ProfileOrdersView: React.FC<ProfileOrdersViewProps> = ({
  mode,
  session,
  orders,
  lang,
  onNavigate,
  onSignOut,
  onToast,
}) => {
  const t = useT(lang);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    const query = createSupportQuery({
      mobile: session.mobile,
      subject: subject.trim(),
      message: message.trim(),
    });
    setSubject('');
    setMessage('');
    onToast(`Support ticket ${query.id} submitted. We will call back shortly.`, 'success');
  };

  return (
    <div className="space-y-7 pixora-enter">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">
            {mode === 'orders' ? t.myOrdersTitle : t.profileTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-[#9AA3B2]">
            {mode === 'orders'
              ? t.myOrdersSubtitle
              : `Signed in as +91 ${session.mobile}`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <PWAInstallButton />
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 dark:border-white/10 px-4 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
          >
            <LogOut className="h-4 w-4" />
            <span>{t.signOut}</span>
          </button>
        </div>
      </div>

      {/* Profile Summary Card */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="pixora-card rounded-3xl p-5">
          <p className="text-xs text-slate-500 dark:text-[#9AA3B2]">Registered Mobile</p>
          <p className="mt-1 font-display text-xl font-bold tabular-nums">+91 {session.mobile}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#9AA3B2]">Customer Account</p>
        </div>

        <div className="pixora-card rounded-3xl p-5">
          <p className="text-xs text-slate-500 dark:text-[#9AA3B2]">Membership Status</p>
          <div className="mt-1 flex items-center gap-2">
            {session.isVip ? (
              <>
                <Crown className="h-5 w-5 text-amber-500" />
                <span className="font-display text-xl font-bold text-amber-600 dark:text-[#FDE047]">
                  VIP Gold Active
                </span>
              </>
            ) : (
              <>
                <span className="font-display text-xl font-bold">Standard</span>
                <button
                  type="button"
                  onClick={() => onNavigate('vip')}
                  className="ml-auto text-xs font-semibold text-[#E11D48] dark:text-[#FF4B91] hover:underline"
                >
                  Upgrade ₹199
                </button>
              </>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#9AA3B2]">
            {session.isVip ? '15% automatic discount active' : 'Save 15% with VIP pass'}
          </p>
        </div>

        <div className="pixora-card rounded-3xl p-5">
          <p className="text-xs text-slate-500 dark:text-[#9AA3B2]">Total Orders Placed</p>
          <p className="mt-1 font-display text-3xl font-bold tabular-nums">{orders.length}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#9AA3B2]">Across verified studios</p>
        </div>
      </section>

      {/* My Orders Tracker */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Package className="h-5 w-5 text-[#E11D48] dark:text-[#FF4B91]" />
          <h2 className="font-display text-xl font-semibold">{t.myOrdersTitle}</h2>
        </div>

        {orders.length === 0 ? (
          <div className="pixora-card flex flex-col items-center justify-center rounded-3xl py-14 px-6 text-center">
            <ShoppingBag className="h-8 w-8 text-slate-400" />
            <p className="mt-3 text-sm text-slate-500 dark:text-[#9AA3B2]">{t.noOrdersYet}</p>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="mt-4 rounded-xl pixora-gradient px-5 py-2.5 text-xs font-semibold text-white"
            >
              {t.browseCatalog}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const isCancelled = order.status === 'Cancelled';
              const stepIdx = isCancelled ? -1 : ORDER_STATUS_STEPS.indexOf(order.status);
              return (
                <article key={order.id} className="pixora-card rounded-3xl p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#E11D48] dark:text-[#FF4B91] tabular-nums">
                        {order.id} · {order.shop}
                      </p>
                      <h3 className="mt-0.5 text-base font-semibold">{order.productName}</h3>
                      <p className="text-xs text-slate-500 dark:text-[#9AA3B2] tabular-nums">
                        {new Date(order.createdAt).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-base font-bold tabular-nums">{formatInr(order.price)}</p>
                      <p
                        className={`text-xs font-semibold ${
                          isCancelled
                            ? 'text-rose-500'
                            : order.status === 'Delivered'
                            ? 'text-emerald-500'
                            : 'text-amber-500'
                        }`}
                      >
                        {translateStatus(order.status, lang)}
                      </p>
                    </div>
                  </div>

                  {/* Step Progress Bar */}
                  {!isCancelled ? (
                    <div className="grid grid-cols-5 gap-2 pt-2">
                      {ORDER_STATUS_STEPS.map((label, i) => {
                        const completed = i <= stepIdx;
                        return (
                          <div key={label} className="space-y-1.5">
                            <div
                              className={`h-1.5 rounded-full transition-colors ${
                                completed
                                  ? 'pixora-gradient'
                                  : 'bg-slate-200 dark:bg-white/10'
                              }`}
                            />
                            <p
                              className={`text-[10px] leading-tight hidden sm:block ${
                                completed
                                  ? 'font-semibold text-slate-900 dark:text-white'
                                  : 'text-slate-400 dark:text-slate-500'
                              }`}
                            >
                              {translateStatus(label, lang)}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-xl bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-600 dark:text-rose-300">
                      This order has been cancelled. Contact support if you need assistance.
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Help Center */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 pt-2">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-[#E11D48] dark:text-[#FF4B91]" />
            <h2 className="font-display text-xl font-semibold">{t.helpCenter}</h2>
          </div>

          <div className="flex flex-wrap gap-4 text-sm">
            <a
              href="tel:+919876500000"
              className="pixora-card inline-flex items-center gap-2.5 rounded-2xl px-4 py-3 font-semibold hover:border-[#E11D48]"
            >
              <Phone className="h-4 w-4 text-[#E11D48] dark:text-[#FF4B91]" />
              <span className="tabular-nums">+91 98765 00000</span>
            </a>
            <a
              href="mailto:support@pixoraapp.in"
              className="pixora-card inline-flex items-center gap-2.5 rounded-2xl px-4 py-3 font-semibold hover:border-[#E11D48]"
            >
              <Mail className="h-4 w-4 text-[#E11D48] dark:text-[#FF4B91]" />
              <span>support@pixoraapp.in</span>
            </a>
          </div>

          <div className="space-y-2.5">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="pixora-card overflow-hidden rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-200/70 dark:border-white/10 px-5 py-3.5 text-xs leading-relaxed text-slate-600 dark:text-[#9AA3B2]">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSupportSubmit} className="pixora-card rounded-3xl p-6 space-y-4 lg:col-span-5 h-fit">
          <h3 className="font-display text-lg font-semibold">Submit Support Query</h3>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Subject
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Order inquiry, custom sizing, wedding slot..."
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E111A] px-3.5 text-sm outline-none focus:border-[#E11D48] dark:focus:border-[#FF4B91]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Message
            </label>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can our studio team help you?"
              className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E111A] p-3 text-sm outline-none focus:border-[#E11D48] dark:focus:border-[#FF4B91]"
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl pixora-gradient text-xs font-semibold text-white"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Send Message</span>
          </button>
        </form>
      </section>
    </div>
  );
};
