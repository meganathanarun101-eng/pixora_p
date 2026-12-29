import React, { useState } from 'react';
import { Calendar, Camera, Check, CheckCircle2, MapPin } from 'lucide-react';
import { WEDDING_PACKAGES } from '../data/seed';
import { formatInr, useT } from '../i18n/translations';
import { AuthSession, Language, WeddingBooking } from '../types/pixora';

interface WeddingViewProps {
  session: AuthSession;
  lang: Language;
  bookings: WeddingBooking[];
  onCreateBooking: (input: Omit<WeddingBooking, 'id' | 'createdAt'>) => Promise<WeddingBooking>;
}

export const WeddingView: React.FC<WeddingViewProps> = ({
  session,
  lang,
  bookings,
  onCreateBooking,
}) => {
  const t = useT(lang);
  const [selectedPkgId, setSelectedPkgId] = useState<'basic' | 'premium' | 'royal'>('premium');
  const [coupleName, setCoupleName] = useState('');
  const [weddingDate, setWeddingDate] = useState('');
  const [venue, setVenue] = useState('');
  const [mobile, setMobile] = useState(session.mobile);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<WeddingBooking | null>(null);
  const [error, setError] = useState('');

  const selectedPkg = WEDDING_PACKAGES.find((p) => p.id === selectedPkgId) || WEDDING_PACKAGES[1];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!coupleName.trim() || !weddingDate || !venue.trim()) {
      setError('Please enter couple name, wedding date, and venue/city.');
      return;
    }
    setSubmitting(true);
    try {
      const booking = await onCreateBooking({
        coupleName: coupleName.trim(),
        weddingDate,
        venue: venue.trim(),
        mobile: mobile.replace(/\D/g, '').slice(0, 10) || session.mobile,
        packageId: selectedPkg.id,
        packageName: selectedPkg.fallbackName,
        price: selectedPkg.price,
        notes: notes.trim(),
      });
      setConfirmed(booking);
      setCoupleName('');
      setVenue('');
      setNotes('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-7 pixora-enter">
      <div>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">{t.weddingTitle}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-[#9AA3B2]">{t.weddingSubtitle}</p>
      </div>

      {/* Confirmation Banner Card */}
      {confirmed && (
        <div className="pixora-card rounded-3xl border-emerald-500/40 p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                Booking Confirmed · SMS Alert Dispatched
              </p>
              <h2 className="mt-1 font-display text-xl font-bold">
                {confirmed.id} — {confirmed.coupleName}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-[#9AA3B2]">
                {confirmed.packageName} ({formatInr(confirmed.price)}) on{' '}
                <strong className="tabular-nums">{confirmed.weddingDate}</strong> at {confirmed.venue}.
                Confirmation sent to +91 {confirmed.mobile}.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Package Selection Cards */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {WEDDING_PACKAGES.map((pkg) => {
          const active = pkg.id === selectedPkgId;
          const features = lang === 'ta' ? pkg.featuresTa : pkg.features;
          return (
            <button
              key={pkg.id}
              type="button"
              onClick={() => setSelectedPkgId(pkg.id)}
              className={`pixora-card flex flex-col rounded-3xl p-6 text-left transition-all ${
                active
                  ? 'ring-2 ring-[#FF4B91] -translate-y-0.5'
                  : 'hover:-translate-y-0.5'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <Camera className={`h-5 w-5 ${active ? 'text-[#E11D48] dark:text-[#FF4B91]' : 'text-slate-400'}`} />
                {pkg.recommended && (
                  <span className="text-[11px] font-semibold text-[#E11D48] dark:text-[#FF4B91]">
                    Most Popular
                  </span>
                )}
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold">{pkg.fallbackName}</h3>
              <p className="mt-2 font-display text-3xl font-bold tabular-nums pixora-text-gradient">
                {formatInr(pkg.price)}
              </p>
              <ul className="mt-5 space-y-2.5 text-xs text-slate-600 dark:text-[#9AA3B2]">
                {features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 text-emerald-500 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 pt-4 border-t border-slate-200 dark:border-white/10 w-full">
                <span className={`text-xs font-semibold ${active ? 'text-[#E11D48] dark:text-[#FF4B91]' : 'text-slate-500'}`}>
                  {active ? 'Selected package' : 'Tap to select'}
                </span>
              </div>
            </button>
          );
        })}
      </section>

      {/* Multi-section Booking Form */}
      <form onSubmit={handleSubmit} className="pixora-card rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center border-b border-slate-200 dark:border-white/10 pb-4">
          <h2 className="font-display text-xl font-semibold">Event Details</h2>
          <p className="text-sm font-semibold text-[#E11D48] dark:text-[#FF4B91] tabular-nums">
            {selectedPkg.fallbackName} · {formatInr(selectedPkg.price)}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Couple Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Arjun & Priya"
              value={coupleName}
              onChange={(e) => setCoupleName(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E111A] px-3.5 text-sm outline-none focus:border-[#E11D48] dark:focus:border-[#FF4B91]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Wedding Date
            </label>
            <input
              type="date"
              required
              value={weddingDate}
              onChange={(e) => setWeddingDate(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E111A] px-3.5 text-sm outline-none focus:border-[#E11D48] dark:focus:border-[#FF4B91]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Venue / City
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Sri Lakshmi Mahal, Salem"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E111A] px-3.5 text-sm outline-none focus:border-[#E11D48] dark:focus:border-[#FF4B91]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Contact Mobile (+91)
            </label>
            <input
              type="tel"
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E111A] px-3.5 text-sm tabular-nums outline-none focus:border-[#E11D48] dark:focus:border-[#FF4B91]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Special Notes (rituals, drone restrictions, pre-wedding locations)
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Share muhurtham timing, reception venue, or preferred frame sizes..."
            className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E111A] p-3.5 text-sm outline-none focus:border-[#E11D48] dark:focus:border-[#FF4B91]"
          />
        </div>

        {error && <p className="text-xs font-medium text-rose-500">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl pixora-gradient px-7 text-sm font-semibold text-white shadow-lg shadow-[#8B5CF6]/20 hover:opacity-95 disabled:opacity-60"
        >
          <span>{submitting ? 'Confirming...' : t.confirmBooking}</span>
        </button>
      </form>

      {/* Previous Bookings */}
      {bookings.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-semibold">Your Reserved Dates</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {bookings.map((b) => (
              <div key={b.id} className="pixora-card rounded-2xl p-4 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#E11D48] dark:text-[#FF4B91] tabular-nums">{b.id}</span>
                  <span className="font-bold tabular-nums">{formatInr(b.price)}</span>
                </div>
                <p className="font-display text-base font-semibold">{b.coupleName}</p>
                <p className="text-xs text-slate-500 dark:text-[#9AA3B2]">{b.packageName}</p>
                <div className="flex flex-wrap gap-3 pt-1 text-xs text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Calendar className="h-3.5 w-3.5" /> {b.weddingDate}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {b.venue}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
