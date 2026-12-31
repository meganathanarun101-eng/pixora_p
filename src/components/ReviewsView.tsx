import React, { useMemo, useState } from 'react';
import { ImagePlus, Star, X } from 'lucide-react';
import { useT } from '../i18n/translations';
import { AuthSession, Language, Review, Shop } from '../types/pixora';

interface ReviewsViewProps {
  shops: Shop[];
  reviews: Review[];
  session: AuthSession;
  lang: Language;
  onAddReview: (params: {
    shop: string;
    rating: number;
    comment: string;
    mediaFile?: File | null;
    mediaPreviewUrl?: string;
    mediaType?: 'image' | 'video';
  }) => Promise<void>;
}

function maskMobile(mobile: string): string {
  const digits = mobile.replace(/\D/g, '');
  return `User ••••${digits.slice(-4) || '0000'}`;
}

export const ReviewsView: React.FC<ReviewsViewProps> = ({
  shops,
  reviews,
  lang,
  onAddReview,
}) => {
  const t = useT(lang);
  const [filterShop, setFilterShop] = useState<string>('All');
  const [selectedShop, setSelectedShop] = useState<string>(shops[0]?.name || '');
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video' | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const visibleReviews = useMemo(
    () => (filterShop === 'All' ? reviews : reviews.filter((r) => r.shop === filterShop)),
    [reviews, filterShop]
  );

  const handleFileChange = (file: File) => {
    const isVideo = file.type.startsWith('video/');
    setMediaFile(file);
    setMediaType(isVideo ? 'video' : 'image');

    const reader = new FileReader();
    reader.onload = () => setMediaPreview(String(reader.result));
    reader.onerror = () => {
      setMediaFile(null);
      setMediaPreview(null);
      setMediaType(undefined);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      await onAddReview({
        shop: selectedShop,
        rating,
        comment: comment.trim(),
        mediaFile,
        mediaPreviewUrl: mediaPreview || undefined,
        mediaType,
      });
      setComment('');
      setRating(5);
      setMediaFile(null);
      setMediaPreview(null);
      setMediaType(undefined);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-7 pixora-enter">
      <div>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">{t.reviewsTitle}</h1>
        <p className="mt-1 text-sm text-p-muted">{t.reviewsSubtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Submit Review Form */}
        <form onSubmit={handleSubmit} className="pixora-card rounded-2xl p-6 space-y-4 lg:col-span-5 h-fit">
          <h2 className="font-display text-xl font-semibold">Write a Review</h2>

          <div>
            <label className="block text-xs font-semibold text-p-muted dark:text-slate-300">
              Select Studio
            </label>
            <select
              value={selectedShop}
              onChange={(e) => setSelectedShop(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg px-3 text-sm outline-none"
            >
              {shops.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name} ({s.city})
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-xs font-semibold text-p-muted dark:text-slate-300">Rating</p>
            <div className="mt-2 flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-p-border hover:scale-105 transition-transform"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    className={`h-5 w-5 ${
                      star <= rating
                        ? 'fill-[#EAB308] text-[#EAB308]'
                        : 'text-slate-300 dark:text-p-muted'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-p-muted dark:text-slate-300">
              Your Experience
            </label>
            <textarea
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share frame quality, packaging, delivery speed, or sketch likeness..."
              className="mt-1.5 w-full rounded-xl border border-p-border bg-white dark:bg-p-bg p-3 text-sm outline-none focus:border-p-accent"
            />
          </div>

          <div>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 dark:border-white/20 py-3.5 text-xs font-semibold text-p-muted dark:text-slate-300 hover:border-p-accent">
              <ImagePlus className="h-4 w-4 text-p-accent dark:text-p-accent-soft" />
              <span>Upload Photo or Video (JPG, PNG, MP4)</span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.mp4,image/jpeg,image/png,video/mp4"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFileChange(f);
                  e.target.value = '';
                }}
              />
            </label>

            {mediaPreview && (
              <div className="relative mt-3 overflow-hidden rounded-2xl border border-p-border">
                {mediaType === 'video' ? (
                  <video src={mediaPreview} controls className="max-h-48 w-full bg-black" />
                ) : (
                  <img src={mediaPreview} alt="Review upload preview" className="max-h-48 w-full object-cover" />
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMediaFile(null);
                    setMediaPreview(null);
                    setMediaType(undefined);
                  }}
                  className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white"
                  aria-label="Remove media"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="h-11 w-full rounded-xl pixora-gradient text-sm font-semibold text-white shadow-md disabled:opacity-60"
          >
            {submitting ? 'Publishing...' : t.submitReview}
          </button>
        </form>

        {/* Filterable Reviews Feed */}
        <div className="space-y-4 lg:col-span-7">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            {['All', ...shops.map((s) => s.name)].map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setFilterShop(name)}
                className={`h-9 rounded-full px-4 text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                  filterShop === name
                    ? 'pixora-gradient text-white'
                    : 'border border-p-border bg-white dark:bg-white/5 text-p-muted'
                }`}
              >
                {name}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {visibleReviews.length === 0 ? (
              <div className="pixora-card rounded-2xl py-12 px-6 text-center text-sm text-p-muted">
                No reviews yet for {filterShop}. Be the first to share your experience.
              </div>
            ) : visibleReviews.map((review) => (
              <article key={review.id} className="pixora-card rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold tabular-nums">{maskMobile(review.mobile)}</p>
                    <p className="text-xs text-p-muted">
                      {review.shop} ·{' '}
                      {new Date(review.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-4 w-4 ${
                          idx < review.rating ? 'fill-[#EAB308] text-[#EAB308]' : 'text-slate-300 dark:text-p-muted'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {review.comment}
                </p>

                {review.mediaUrl && review.mediaType === 'video' && (
                  <video
                    src={review.mediaUrl}
                    controls
                    preload="metadata"
                    className="max-h-64 w-full rounded-2xl bg-black"
                  />
                )}

                {review.mediaUrl && review.mediaType === 'image' && (
                  <button
                    type="button"
                    onClick={() => setLightboxUrl(review.mediaUrl || null)}
                    className="block overflow-hidden rounded-2xl border border-p-border"
                  >
                    <img
                      src={review.mediaUrl}
                      alt="Customer review photo"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={(e) => {
                        (e.currentTarget.parentElement as HTMLElement | null)?.classList.add('hidden');
                      }}
                      className="max-h-64 w-auto object-cover hover:opacity-95 transition-opacity"
                    />
                  </button>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Image Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            aria-label="Close lightbox"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightboxUrl}
            alt="Full size review media"
            className="max-h-[85dvh] max-w-full rounded-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
};
