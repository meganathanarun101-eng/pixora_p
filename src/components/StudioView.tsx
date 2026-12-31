import React, { useEffect, useRef, useState } from 'react';
import { Download, LayoutGrid, PenTool, ShoppingBag, Trash2, Upload } from 'lucide-react';
import { formatInr, useT } from '../i18n/translations';
import { AuthSession, Language, Product } from '../types/pixora';

interface StudioViewProps {
  products: Product[];
  session: AuthSession;
  lang: Language;
  onOrderProduct: (product: Product, note?: string) => Promise<void>;
  onToast: (message: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}

type CollageLayout = 'side-by-side' | 'grid-2x2' | 'polaroid';

export const StudioView: React.FC<StudioViewProps> = ({
  products,
  session,
  lang,
  onOrderProduct,
  onToast,
}) => {
  const t = useT(lang);
  const [tab, setTab] = useState<'sketch' | 'collage'>('sketch');

  // Pencil sketch state
  const [sourceImgUrl, setSourceImgUrl] = useState<string | null>(null);
  const [intensity, setIntensity] = useState<number>(68);
  const sketchCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedSketchImgRef = useRef<HTMLImageElement | null>(null);

  // Collage state
  const [collagePhotos, setCollagePhotos] = useState<string[]>([]);
  const [layout, setLayout] = useState<CollageLayout>('grid-2x2');
  const [borderColor, setBorderColor] = useState<string>('#FFFFFF');
  const [spacing, setSpacing] = useState<number>(18);
  const collageCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const renderPencilSketch = () => {
    const img = loadedSketchImgRef.current;
    const canvas = sketchCanvasRef.current;
    if (!img || !canvas) return;

    const maxW = 720;
    const scale = img.width > maxW ? maxW / img.width : 1;
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Step 1: Grayscale base
    const baseCanvas = document.createElement('canvas');
    baseCanvas.width = w;
    baseCanvas.height = h;
    const bCtx = baseCanvas.getContext('2d');
    if (!bCtx) return;
    bCtx.filter = 'grayscale(100%) contrast(115%)';
    bCtx.drawImage(img, 0, 0, w, h);

    // Step 2: Inverted blurred layer
    const blurRadius = Math.max(2, Math.round((intensity / 100) * 16));
    const invCanvas = document.createElement('canvas');
    invCanvas.width = w;
    invCanvas.height = h;
    const iCtx = invCanvas.getContext('2d');
    if (!iCtx) return;
    iCtx.filter = `grayscale(100%) invert(100%) blur(${blurRadius}px)`;
    iCtx.drawImage(img, 0, 0, w, h);

    // Step 3: Color dodge blend for authentic graphite sketch shading
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(baseCanvas, 0, 0);
    ctx.globalCompositeOperation = 'color-dodge';
    ctx.drawImage(invCanvas, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    // Step 4: Fine contrast enhancement
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;
    const strength = 1 + (intensity / 100) * 1.45;
    for (let i = 0; i < d.length; i += 4) {
      let lum = d[i];
      lum = Math.max(0, Math.min(255, Math.round(255 - (255 - lum) * strength)));
      // Subtle warm cotton rag paper tint
      d[i] = lum;
      d[i + 1] = Math.max(0, lum - 2);
      d[i + 2] = Math.max(0, lum - 6);
    }
    ctx.putImageData(imgData, 0, 0);
  };

  useEffect(() => {
    if (tab === 'sketch' && loadedSketchImgRef.current) {
      renderPencilSketch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intensity, tab, sourceImgUrl]);

  const handleSketchUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result);
      const img = new Image();
      img.onload = () => {
        loadedSketchImgRef.current = img;
        setSourceImgUrl(src);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadSketch = () => {
    const canvas = sketchCanvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'pixora-ai-pencil-sketch.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    onToast('Pencil sketch PNG downloaded', 'success');
  };

  const handleOrderSketch = async () => {
    const sketchProd =
      products.find((p) => p.category === 'AI Pencil Art') || {
        id: 'prod-6',
        name: 'AI Pencil Sketch Portrait A3',
        category: 'AI Pencil Art' as const,
        price: 750,
        shop: 'Pixel Magic Gifts',
        wallColor: 'Any' as const,
      };
    await onOrderProduct(sketchProd, `Studio sketch intensity: ${intensity}%`);
  };

  // Collage rendering
  useEffect(() => {
    if (tab !== 'collage') return;
    const canvas = collageCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 900;
    const H = layout === 'side-by-side' ? 520 : layout === 'polaroid' ? 680 : 900;
    canvas.width = W;
    canvas.height = H;

    ctx.fillStyle = borderColor;
    ctx.fillRect(0, 0, W, H);

    if (collagePhotos.length === 0) return;

    const loadAll = async () => {
      const imgs = await Promise.all(
        collagePhotos.slice(0, 4).map(
          (src) =>
            new Promise<HTMLImageElement>((resolve) => {
              const im = new Image();
              im.onload = () => resolve(im);
              im.src = src;
            })
        )
      );

      const drawCover = (im: HTMLImageElement, x: number, y: number, w: number, h: number) => {
        const imgRatio = im.width / im.height;
        const boxRatio = w / h;
        let sx = 0, sy = 0, sw = im.width, sh = im.height;
        if (imgRatio > boxRatio) {
          sw = im.height * boxRatio;
          sx = (im.width - sw) / 2;
        } else {
          sh = im.width / boxRatio;
          sy = (im.height - sh) / 2;
        }
        ctx.drawImage(im, sx, sy, sw, sh, x, y, w, h);
      };

      const pad = spacing;
      if (layout === 'side-by-side') {
        const count = Math.max(2, Math.min(4, imgs.length));
        const cellW = (W - pad * (count + 1)) / count;
        const cellH = H - pad * 2;
        imgs.slice(0, count).forEach((im, idx) => {
          drawCover(im, pad + idx * (cellW + pad), pad, cellW, cellH);
        });
      } else if (layout === 'grid-2x2') {
        const cellW = (W - pad * 3) / 2;
        const cellH = (H - pad * 3) / 2;
        imgs.forEach((im, idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          drawCover(im, pad + col * (cellW + pad), pad + row * (cellH + pad), cellW, cellH);
        });
      } else {
        // Polaroid Frame aesthetic
        const polaroidPad = Math.max(24, pad * 1.6);
        const bottomChin = 128;
        ctx.fillStyle = borderColor === '#0F1312' ? '#161B1A' : '#FFFFFF';
        ctx.fillRect(0, 0, W, H);
        const innerW = W - polaroidPad * 2;
        const innerH = H - polaroidPad - bottomChin;
        if (imgs.length === 1) {
          drawCover(imgs[0], polaroidPad, polaroidPad, innerW, innerH);
        } else {
          const subGap = Math.max(8, Math.round(pad / 2));
          const cols = 2;
          const rows = imgs.length > 2 ? 2 : 1;
          const cw = (innerW - subGap * (cols - 1)) / cols;
          const ch = (innerH - subGap * (rows - 1)) / rows;
          imgs.forEach((im, idx) => {
            const c = idx % cols;
            const r = Math.floor(idx / cols);
            drawCover(im, polaroidPad + c * (cw + subGap), polaroidPad + r * (ch + subGap), cw, ch);
          });
        }
        ctx.fillStyle = borderColor === '#0F1312' ? '#F2F1EC' : '#141918';
        ctx.font = '600 28px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('Pixora Studio Memories', W / 2, H - 52);
      }
    };

    loadAll();
  }, [collagePhotos, layout, borderColor, spacing, tab]);

  const handleCollageUpload = (files: FileList) => {
    const remaining = 4 - collagePhotos.length;
    if (remaining <= 0) {
      onToast('Maximum 4 photos per collage', 'warning');
      return;
    }
    Array.from(files)
      .slice(0, remaining)
      .forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          setCollagePhotos((prev) => [...prev, String(reader.result)].slice(0, 4));
        };
        reader.readAsDataURL(file);
      });
  };

  const handleDownloadCollage = () => {
    const canvas = collageCanvasRef.current;
    if (!canvas || collagePhotos.length < 2) return;
    const link = document.createElement('a');
    link.download = `pixora-collage-${layout}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    onToast('Collage PNG downloaded', 'success');
  };

  const sketchPrice = session.isVip ? Math.round(750 * 0.85) : 750;

  return (
    <div className="space-y-6 pixora-enter">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">{t.studioTitle}</h1>
          <p className="mt-1 text-sm text-p-muted">{t.studioSubtitle}</p>
        </div>

        {/* 2-Tab Segmented Switcher */}
        <div className="inline-flex rounded-2xl bg-slate-200/70 dark:bg-white/5 p-1 self-start">
          <button
            type="button"
            onClick={() => setTab('sketch')}
            className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
              tab === 'sketch'
                ? 'pixora-gradient text-white shadow-md shadow-black/15'
                : 'text-p-muted hover:text-p-text'
            }`}
          >
            <PenTool className="h-3.5 w-3.5" />
            <span>{t.tabSketch}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('collage')}
            className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
              tab === 'collage'
                ? 'pixora-gradient text-white shadow-md shadow-black/15'
                : 'text-p-muted hover:text-p-text'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>{t.tabCollage}</span>
          </button>
        </div>
      </div>

      {tab === 'sketch' ? (
        <div className="pixora-card rounded-2xl p-5 sm:p-6 space-y-6">
          {!sourceImgUrl ? (
            <label className="flex min-h-[280px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 dark:border-p-border bg-slate-50/70 dark:bg-white/[0.02] p-8 text-center transition-colors hover:border-p-accent">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl pixora-gradient text-white shadow-lg">
                <PenTool className="h-6 w-6" />
              </div>
              <p className="mt-4 font-display text-xl font-semibold">Upload a Portrait or Photo</p>
              <p className="mt-1 max-w-sm text-xs text-p-muted">
                Renders a real-time client-side grayscale, dodge-blend graphite pencil sketch preview right in your browser.
              </p>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleSketchUpload(f);
                  e.target.value = '';
                }}
              />
            </label>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-p-muted">Original Photo</p>
                  <div className="overflow-hidden rounded-2xl border border-p-border bg-slate-100 dark:bg-p-bg">
                    <img src={sourceImgUrl} alt="Original uploaded portrait" className="w-full h-auto max-h-[420px] object-contain mx-auto" />
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-p-accent dark:text-p-accent-soft">AI Pencil Art Preview</p>
                  <div className="overflow-hidden rounded-2xl border border-p-border bg-[#FAF8F4]">
                    <canvas ref={sketchCanvasRef} className="w-full h-auto max-h-[420px] object-contain mx-auto block" />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-5 border-t border-p-border pt-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex-1 max-w-sm">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Pencil Sketch Intensity</span>
                    <span className="tabular-nums text-p-accent dark:text-p-accent-soft">{intensity}%</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={100}
                    value={intensity}
                    onChange={(e) => setIntensity(Number(e.target.value))}
                    className="mt-2 w-full accent-p-accent dark:accent-p-accent-soft"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-p-border px-4 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-white/5">
                    <Upload className="h-4 w-4" />
                    <span>New Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleSketchUpload(f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleDownloadSketch}
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-p-border bg-white dark:bg-white/5 px-4 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-white/10"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download PNG</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleOrderSketch}
                    className="inline-flex h-11 items-center gap-2 rounded-xl pixora-gradient px-5 text-xs font-semibold text-white shadow-md whitespace-nowrap"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Order as A3 Framed Sketch ({formatInr(sketchPrice)})</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Controls */}
          <div className="pixora-card rounded-2xl p-5 lg:col-span-4 space-y-5">
            <div>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 dark:border-p-border bg-slate-50 dark:bg-white/[0.02] py-5 text-sm font-semibold hover:border-p-accent">
                <Upload className="h-4 w-4 text-p-accent dark:text-p-accent-soft" />
                <span>Add Photos ({collagePhotos.length}/4)</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) handleCollageUpload(e.target.files);
                    e.target.value = '';
                  }}
                />
              </label>

              {collagePhotos.length > 0 && (
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {collagePhotos.map((src, i) => (
                    <div key={i} className="group relative aspect-square overflow-hidden rounded-xl border border-p-border">
                      <img src={src} alt={`Collage item ${i + 1}`} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setCollagePhotos((prev) => prev.filter((_, idx) => idx !== i))}
                        className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white"
                        aria-label="Remove photo"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <p className="text-xs font-semibold text-p-muted dark:text-slate-300">Layout Style</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {[
                  { id: 'side-by-side' as const, label: 'Side-by-Side' },
                  { id: 'grid-2x2' as const, label: '2×2 Grid' },
                  { id: 'polaroid' as const, label: 'Polaroid' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLayout(opt.id)}
                    className={`h-10 rounded-xl text-[11px] font-semibold transition-all whitespace-nowrap ${
                      layout === opt.id
                        ? 'pixora-gradient text-white'
                        : 'border border-p-border text-p-muted dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-p-muted dark:text-slate-300">Border Color</p>
              <div className="mt-2 flex items-center gap-2.5">
                {['#FFFFFF', '#0F1312', '#F5EFE6', '#DCE7E3', '#E9E2D4'].map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setBorderColor(hex)}
                    className={`h-8 w-8 rounded-full border-2 transition-transform ${
                      borderColor === hex ? 'scale-110 border-p-accent' : 'border-slate-300 dark:border-white/20'
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Set border color ${hex}`}
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold">
                <span>Frame Spacing</span>
                <span className="tabular-nums">{spacing}px</span>
              </div>
              <input
                type="range"
                min={6}
                max={40}
                value={spacing}
                onChange={(e) => setSpacing(Number(e.target.value))}
                className="mt-2 w-full accent-p-accent dark:accent-p-accent-soft"
              />
            </div>

            <button
              type="button"
              disabled={collagePhotos.length < 2}
              onClick={handleDownloadCollage}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl pixora-gradient text-xs font-semibold text-white shadow-md disabled:opacity-45"
            >
              <Download className="h-4 w-4" />
              <span>Download Collage PNG</span>
            </button>
          </div>

          {/* Live Collage Preview */}
          <div className="pixora-card flex items-center justify-center rounded-2xl p-5 lg:col-span-8 min-h-[340px]">
            {collagePhotos.length === 0 ? (
              <div className="text-center">
                <LayoutGrid className="mx-auto h-10 w-10 text-slate-400" />
                <p className="mt-3 text-sm font-semibold">Upload 2 to 4 photos to preview your collage</p>
                <p className="mt-1 text-xs text-p-muted">
                  Customize border colors, spacing, and download in crisp high resolution.
                </p>
              </div>
            ) : (
              <canvas
                ref={collageCanvasRef}
                className="max-h-[520px] w-auto max-w-full rounded-2xl shadow-sm border border-p-border"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
