import React, { useState } from 'react';
import { Check, Crown, Sparkles, Truck, Zap } from 'lucide-react';
import { useT } from '../i18n/translations';
import { AuthSession, Language } from '../types/pixora';
import { QrCodeCanvas } from './QrCodeCanvas';

interface VipViewProps {
  session: AuthSession;
  lang: Language;
  onActivateVip: () => Promise<void>;
}

const VIP_UPI_URI =
  'upi://pay?pa=pixora.startup@upi&pn=Pixora&am=199&cu=INR&tn=Pixora%20VIP%20User';

export const VipView: React.FC<VipViewProps> = ({ session, lang, onActivateVip }) => {
  const t = useT(lang);
  const [activating, setActivating] = useState(false);

  const handleConfirm = async () => {
    setActivating(true);
    try {
      await onActivateVip();
    } finally {
      setActivating(false);
    }
  };

  if (session.isVip) {
    return (
      <div className="mx-auto max-w-2xl space-y-6 pixora-enter">
        <div className="relative overflow-hidden rounded-3xl p-8 text-slate-950 shadow-2xl pixora-vip-gradient">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-900/75">
                Active Membership
              </p>
              <h1 className="mt-1 font-display text-3xl font-bold">Pixora VIP Gold</h1>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950/15">
              <Crown className="h-7 w-7 text-slate-950" />
            </div>
          </div>

          <p className="mt-6 text-sm font-medium text-slate-900/85 tabular-nums">
            Member: +91 {session.mobile}
          </p>
          {session.vipExpiry && (
            <p className="mt-1 text-xs font-semibold text-slate-900/75 tabular-nums">
              Valid until{' '}
              {new Date(session.vipExpiry).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
          )}

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3 border-t border-slate-950/15 pt-5 text-xs font-semibold">
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 shrink-0" />
              <span>15% Off Every Order</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 shrink-0" />
              <span>Free Delivery</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 shrink-0" />
              <span>Priority AI Sketch</span>
            </div>
          </div>
        </div>

        <p className="text-center text-sm text-slate-600 dark:text-[#9AA3B2]">
          Your 15% VIP discount is automatically calculated across every product card and checkout modal.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 pixora-enter">
      <div>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">{t.vipTitle}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-[#9AA3B2]">{t.vipSubtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="pixora-card rounded-3xl p-6 sm:p-8 md:col-span-7 space-y-6 border-amber-500/35">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl pixora-vip-gradient text-slate-950 shadow-md">
              <Crown className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold">Gold Member Pass</h2>
              <p className="text-xs text-slate-500 dark:text-[#9AA3B2]">
                Save on every custom gift, frame &amp; portrait
              </p>
            </div>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="font-display text-4xl font-bold tabular-nums">₹199</span>
            <span className="text-sm text-slate-500 dark:text-[#9AA3B2]">/ month</span>
          </div>

          <ul className="space-y-3 text-sm">
            {[
              { icon: Sparkles, text: 'Instant 15% discount on every order across all partner shops' },
              { icon: Truck, text: 'Free insured delivery across Edappadi, Salem & Erode' },
              { icon: Zap, text: 'Priority processing for AI Pencil Art & custom frames' },
              { icon: Crown, text: 'Exclusive Festival & Anniversary Couple Combo drops' },
            ].map((perk) => {
              const Icon = perk.icon;
              return (
                <li key={perk.text} className="flex items-start gap-3">
                  <Icon className="mt-0.5 h-4 w-4 text-amber-500 shrink-0" />
                  <span className="text-slate-700 dark:text-slate-200">{perk.text}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="pixora-card flex flex-col items-center justify-center rounded-3xl p-6 text-center md:col-span-5">
          <p className="text-xs font-semibold text-slate-500 dark:text-[#9AA3B2]">
            Scan with any UPI App (GPay / PhonePe / Paytm)
          </p>
          <QrCodeCanvas value={VIP_UPI_URI} size={184} className="mt-4" />
          <p className="mt-3 text-xs font-medium text-slate-500 dark:text-[#9AA3B2] tabular-nums">
            pixora.startup@upi · ₹199.00
          </p>
          <button
            type="button"
            disabled={activating}
            onClick={handleConfirm}
            className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-2xl pixora-vip-gradient text-sm font-bold text-slate-950 shadow-lg hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
          >
            <Check className="h-4 w-4" />
            <span>{activating ? 'Activating...' : 'Confirm Payment Sent'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
