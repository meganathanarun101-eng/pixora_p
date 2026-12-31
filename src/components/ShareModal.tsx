import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Mail,
  MessageCircle,
  Send,
  Share2,
  Smartphone,
  X,
} from 'lucide-react';
import { formatInr, useT } from '../i18n/translations';
import { Language, Product } from '../types/pixora';
import { ProductArtwork } from './ProductArtwork';

export interface SharePayload {
  title: string;
  text: string;
  url: string;
  product?: Product;
}

interface ShareModalProps {
  payload: SharePayload | null;
  lang: Language;
  onClose: () => void;
  onToast: (message: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}

type CopyState = 'idle' | 'copied' | 'manual';

export const ShareModal: React.FC<ShareModalProps> = ({
  payload,
  lang,
  onClose,
  onToast,
}) => {
  const t = useT(lang);
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setCopyState('idle');
  }, [payload?.url]);

  useEffect(() => {
    if (!payload) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [payload, onClose]);

  if (!payload) return null;

  const fullMessage = `${payload.text}\n${payload.url}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(fullMessage)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(payload.url)}&text=${encodeURIComponent(payload.text)}`;
  const smsUrl = `sms:?body=${encodeURIComponent(fullMessage)}`;
  const mailUrl = `mailto:?subject=${encodeURIComponent(payload.title)}&body=${encodeURIComponent(fullMessage)}`;
  const supportsNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopy = async () => {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(payload.url);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        if (inputRef.current) {
          inputRef.current.focus();
          inputRef.current.select();
          inputRef.current.setSelectionRange(0, payload.url.length);
          ok = document.execCommand('copy');
        }
      } catch {
        ok = false;
      }
    }

    if (ok) {
      setCopyState('copied');
      onToast(t.shareToastCopied, 'success');
      window.setTimeout(() => setCopyState('idle'), 2600);
    } else {
      inputRef.current?.focus();
      inputRef.current?.select();
      inputRef.current?.setSelectionRange(0, payload.url.length);
      setCopyState('manual');
      onToast(t.shareToastManual, 'warning');
    }
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({
        title: payload.title,
        text: payload.text,
        url: payload.url,
      });
    } catch {
      // User cancelled or native share sheet unavailable
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pixora-share-title"
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
        aria-label="Close share dialog"
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-p-border bg-p-surface p-6 text-p-text shadow-xl pixora-enter">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-p-accent/15 text-p-accent dark:text-p-accent-soft">
              <Share2 className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="pixora-share-title"
                className="font-display text-lg font-semibold leading-tight"
              >
                {payload.product ? t.shareItemTitle : t.shareGalleryTitle}
              </h2>
              <p className="text-xs text-p-muted">{t.shareSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-p-muted hover:bg-black/5 dark:hover:bg-white/5"
            aria-label="Close share modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Preview Card */}
        {payload.product ? (
          <div className="mt-4 flex items-center gap-3.5 rounded-xl border border-p-border bg-p-bg p-3">
            <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg">
              <ProductArtwork product={payload.product} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate">{payload.product.name}</p>
              <p className="text-xs text-p-muted truncate">{payload.product.shop}</p>
              <p className="mt-1 text-sm font-semibold text-p-accent dark:text-p-accent-soft tabular-nums">
                {formatInr(payload.product.price)}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-p-border bg-p-bg p-3.5">
            <p className="font-display text-base font-semibold">{t.brand}</p>
            <p className="mt-0.5 text-xs text-p-muted leading-relaxed">{payload.text}</p>
          </div>
        )}

        {/* Direct Link + Copy */}
        <div className="mt-4">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="pixora-share-url-input"
              className="block text-[11px] font-semibold uppercase tracking-wide text-p-muted"
            >
              {t.shareLinkLabel}
            </label>
            {copyState === 'copied' && (
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                {t.copied}
              </span>
            )}
            {copyState === 'manual' && (
              <span className="text-[11px] font-semibold text-amber-600 dark:text-[#F5D66B]">
                {t.pressCtrlC}
              </span>
            )}
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <input
              id="pixora-share-url-input"
              ref={inputRef}
              type="text"
              readOnly
              value={payload.url}
              onFocus={(e) => e.currentTarget.select()}
              className="h-10 min-w-0 flex-1 rounded-xl border border-p-border bg-p-bg px-3 text-xs text-p-text outline-none focus:border-p-accent"
            />
            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                copyState === 'copied'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-p-accent hover:bg-p-accent-hover text-white'
              }`}
            >
              {copyState === 'copied' ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copyState === 'copied' ? t.copied : t.copyLink}</span>
            </button>
          </div>
        </div>

        {/* Share App Shortcuts */}
        <div className="mt-5 grid grid-cols-4 gap-2.5 text-center">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-1.5 rounded-xl border border-p-border bg-p-bg px-2 py-3 text-[11px] font-medium hover:border-emerald-500/60 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            <MessageCircle className="h-4 w-4 text-emerald-500" />
            <span>WhatsApp</span>
          </a>
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-1.5 rounded-xl border border-p-border bg-p-bg px-2 py-3 text-[11px] font-medium hover:border-sky-500/60 hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
          >
            <Send className="h-4 w-4 text-sky-500" />
            <span>Telegram</span>
          </a>
          <a
            href={smsUrl}
            className="flex flex-col items-center gap-1.5 rounded-xl border border-p-border bg-p-bg px-2 py-3 text-[11px] font-medium hover:border-p-accent transition-colors"
          >
            <Smartphone className="h-4 w-4 text-p-accent dark:text-p-accent-soft" />
            <span>SMS</span>
          </a>
          <a
            href={mailUrl}
            className="flex flex-col items-center gap-1.5 rounded-xl border border-p-border bg-p-bg px-2 py-3 text-[11px] font-medium hover:border-amber-500/60 transition-colors"
          >
            <Mail className="h-4 w-4 text-[#EAB308]" />
            <span>Email</span>
          </a>
        </div>

        {supportsNativeShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-p-border bg-transparent text-xs font-semibold text-p-text hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>{t.moreShareOptions}</span>
          </button>
        )}
      </div>
    </div>
  );
};
