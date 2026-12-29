import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Languages, Moon, ShieldCheck, Smartphone, Sun, User } from 'lucide-react';
import { useT } from '../i18n/translations';
import { sendOtp, verifyOtp } from '../services/api';
import { AuthSession, Language, ThemeMode, UserRole } from '../types/pixora';

interface LoginPageProps {
  onBack: () => void;
  onAuthenticated: (session: AuthSession) => void;
  lang: Language;
  onToggleLang: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onToast: (message: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onBack,
  onAuthenticated,
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  onToast,
}) => {
  const t = useT(lang);
  const [role, setRole] = useState<UserRole>('user');
  const [mobile, setMobile] = useState('');
  const [step, setStep] = useState<'mobile' | 'otp'>('mobile');
  const [digits, setDigits] = useState<string[]>(['', '', '', '']);
  const [demoOtp, setDemoOtp] = useState<string | null>(null);
  const [usedFallback, setUsedFallback] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (step !== 'otp' || countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, countdown]);

  const handleSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError('');
    const cleaned = mobile.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleaned)) {
      setError(
        lang === 'ta'
          ? 'செல்லுபடியாகும் 10 இலக்க இந்திய மொபைல் எண்ணை உள்ளிடவும்.'
          : 'Enter a valid 10-digit Indian mobile number starting with 6–9.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await sendOtp(cleaned, role);
      setMobile(cleaned);
      setDemoOtp(res.demoOtp || null);
      setUsedFallback(res.usedFallback);
      setStep('otp');
      setCountdown(30);
      setDigits(['', '', '', '']);
      onToast(
        res.message ||
          (res.demoOtp
            ? `OTP sent to +91 ${cleaned} (Code: ${res.demoOtp})`
            : `OTP sent to +91 ${cleaned}`),
        'success'
      );
      window.setTimeout(() => inputRefs.current[0]?.focus(), 80);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to send OTP right now. Please try again.';
      setError(msg);
      onToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDigitChange = (index: number, raw: string) => {
    const val = raw.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = val;
    setDigits(next);
    setError('');
    if (val && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join('');
    if (code.length !== 4) {
      setError(lang === 'ta' ? '4 இலக்க OTP குறியீட்டை உள்ளிடவும்.' : 'Please enter all 4 OTP digits.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await verifyOtp(mobile, code, role);
      if (!res.verified) {
        const msg =
          res.message ||
          (lang === 'ta'
            ? 'தவறான OTP குறியீடு. மீண்டும் முயற்சிக்கவும்.'
            : 'Invalid OTP. Please check the code and try again.');
        setError(msg);
        onToast(msg, 'error');
        return;
      }

      onToast(
        res.role === 'admin' ? 'Shop Owner login verified' : 'Welcome to Pixora!',
        'success'
      );

      onAuthenticated({
        mobile,
        role: res.role,
        isVip: res.isVip,
        vipExpiry: res.vipExpiry,
        adminSubExpiry: res.adminSubExpiry,
        adminSubPlan: res.adminSubPlan,
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Verification failed. Please try again.';
      setError(msg);
      onToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#F6F7FB] text-[#0F172A] dark:bg-[#0B0D14] dark:text-[#F4F6FA]">
      <header className="flex h-16 items-center justify-between px-4 sm:px-8 border-b border-slate-200/80 dark:border-white/8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium text-slate-600 dark:text-[#9AA3B2] hover:bg-slate-200/60 dark:hover:bg-white/5"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="font-display text-lg font-bold pixora-text-gradient">{t.brand}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-3 text-xs font-semibold"
          >
            <Languages className="h-3.5 w-3.5" />
            {lang === 'en' ? 'தமிழ்' : 'EN'}
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="pixora-enter pixora-card w-full max-w-md rounded-3xl p-6 sm:p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl pixora-gradient text-white shadow-lg shadow-[#FF4B91]/25">
            {role === 'admin' ? <ShieldCheck className="h-6 w-6" /> : <Smartphone className="h-6 w-6" />}
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold sm:text-3xl">{t.signInTitle}</h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-[#9AA3B2]">
            {lang === 'ta'
              ? 'உங்கள் கணக்கு வகையைத் தேர்ந்தெடுத்து +91 எண்ணுடன் தொடரவும்.'
              : 'Choose your account type and continue with your +91 mobile number.'}
          </p>

          {/* Segmented Role Switcher */}
          <div className="mt-6 grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 dark:bg-white/5 p-1">
            <button
              type="button"
              onClick={() => {
                setRole('user');
                setStep('mobile');
                setError('');
              }}
              className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                role === 'user'
                  ? 'bg-white dark:bg-[#1E2435] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-[#9AA3B2] hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              <User className="h-4 w-4" />
              <span>{t.customerRole}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('admin');
                setStep('mobile');
                setError('');
              }}
              className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                role === 'admin'
                  ? 'bg-white dark:bg-[#1E2435] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-[#9AA3B2] hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{t.adminRole}</span>
            </button>
          </div>

          {step === 'mobile' ? (
            <form onSubmit={handleSendOtp} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="mobile-input"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {t.mobileLabel}
                </label>
                <div className="mt-2 flex h-12 items-center overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E111A] focus-within:border-[#E11D48] dark:focus-within:border-[#FF4B91]">
                  <span className="flex h-full items-center border-r border-slate-200 dark:border-white/10 px-4 text-sm font-semibold text-slate-600 dark:text-[#9AA3B2] tabular-nums">
                    +91
                  </span>
                  <input
                    id="mobile-input"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="9876543210"
                    value={mobile}
                    onChange={(e) => {
                      setMobile(e.target.value.replace(/\D/g, '').slice(0, 10));
                      setError('');
                    }}
                    className="h-full w-full bg-transparent px-4 text-base font-medium tracking-wider tabular-nums outline-none placeholder:text-slate-400"
                    autoFocus
                  />
                </div>
              </div>

              {error && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl pixora-gradient text-sm font-semibold text-white shadow-lg shadow-[#8B5CF6]/20 transition-transform hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
              >
                <span>{submitting ? 'Sending...' : t.sendOtp}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="pt-2 text-center text-xs text-slate-500 dark:text-[#9AA3B2]">
                {lang === 'ta'
                  ? 'டெமோ விரைவு நிரப்பல்: '
                  : 'Quick test number: '}
                <button
                  type="button"
                  onClick={() => setMobile(role === 'admin' ? '9876543210' : '9443218765')}
                  className="font-semibold text-[#E11D48] dark:text-[#FF4B91] hover:underline tabular-nums"
                >
                  {role === 'admin' ? '9876543210' : '9443218765'}
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="mt-6 space-y-5">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-[#9AA3B2]">
                <span className="tabular-nums">+91 {mobile}</span>
                <button
                  type="button"
                  onClick={() => {
                    setStep('mobile');
                    setError('');
                  }}
                  className="font-semibold text-[#E11D48] dark:text-[#FF4B91] hover:underline"
                >
                  {t.changeNumber}
                </button>
              </div>

              {demoOtp && (
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
                  <span>{usedFallback ? t.demoOtpNote : 'OTP code:'} </span>
                  <button
                    type="button"
                    onClick={() => setDigits(demoOtp.split('').slice(0, 4))}
                    className="font-bold underline tabular-nums"
                  >
                    {demoOtp}
                  </button>
                </div>
              )}

              <div className="grid grid-cols-4 gap-3">
                {digits.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      inputRefs.current[i] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleDigitChange(i, e.target.value)}
                    onKeyDown={(e) => handleDigitKeyDown(i, e)}
                    aria-label={`OTP digit ${i + 1}`}
                    className="h-14 w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E111A] text-center font-display text-2xl font-bold tabular-nums outline-none transition-colors focus:border-[#E11D48] dark:focus:border-[#FF4B91]"
                  />
                ))}
              </div>

              {error && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl pixora-gradient text-sm font-semibold text-white shadow-lg shadow-[#8B5CF6]/20 transition-transform hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
              >
                <span>{submitting ? 'Verifying...' : t.verifyOtp}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="text-center text-xs text-slate-500 dark:text-[#9AA3B2]">
                {countdown > 0 ? (
                  <span className="tabular-nums">
                    {t.resendIn} {countdown}s
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSendOtp()}
                    className="font-semibold text-[#E11D48] dark:text-[#FF4B91] hover:underline"
                  >
                    {t.resendOtp}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};
