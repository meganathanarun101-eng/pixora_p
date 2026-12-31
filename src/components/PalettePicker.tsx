import React, { useState } from 'react';
import { Check, ChevronDown, Palette } from 'lucide-react';
import { COLOR_PALETTES, getPaletteMeta } from '../data/palettes';
import { ColorPalette, Language } from '../types/pixora';

interface PalettePickerProps {
  palette: ColorPalette;
  onSelectPalette: (palette: ColorPalette) => void;
  lang: Language;
  compact?: boolean;
  align?: 'left' | 'right';
}

export const PalettePicker: React.FC<PalettePickerProps> = ({
  palette,
  onSelectPalette,
  lang,
  compact = false,
  align = 'left',
}) => {
  const [open, setOpen] = useState(false);
  const current = getPaletteMeta(palette);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={
          compact
            ? 'inline-flex items-center gap-1.5 text-p-muted hover:text-p-text font-medium whitespace-nowrap shrink-0 transition-colors'
            : 'inline-flex h-10 items-center gap-2 rounded-xl border border-p-border bg-p-surface px-3 text-xs font-semibold text-p-text hover:border-p-accent/60 whitespace-nowrap shrink-0 transition-colors'
        }
        aria-label={lang === 'ta' ? 'வண்ணத் தட்டு தேர்வு' : 'Choose color palette'}
        aria-expanded={open}
        title={lang === 'ta' ? 'வண்ணத் தட்டு' : 'Color Palette'}
      >
        <span
          className="h-3.5 w-3.5 rounded-full shrink-0 ring-1 ring-black/10 dark:ring-white/20"
          style={{
            backgroundImage: `linear-gradient(135deg, ${current.swatchPrimary} 0%, ${current.swatchSecondary} 100%)`,
          }}
          aria-hidden="true"
        />
        <span className={compact ? 'hidden sm:inline' : 'hidden sm:inline'}>
          {lang === 'ta' ? current.nameTa : current.name}
        </span>
        {compact && <Palette className="h-3.5 w-3.5 sm:hidden" />}
        <ChevronDown className="h-3 w-3 opacity-70" />
      </button>

      {open && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40"
            aria-label="Close color palette menu"
            onClick={() => setOpen(false)}
          />
          <div
            className={`absolute top-full z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-p-border bg-p-surface p-2 shadow-xl ${
              align === 'right' ? 'right-0' : 'left-0'
            }`}
          >
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-p-muted">
              <Palette className="h-3.5 w-3.5" />
              <span>{lang === 'ta' ? 'வண்ணத் தட்டு' : 'Color Palette'}</span>
            </div>
            <div className="mt-1 space-y-1">
              {COLOR_PALETTES.map((item) => {
                const active = item.id === palette;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectPalette(item.id);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors ${
                      active
                        ? 'bg-p-accent/12 text-p-text'
                        : 'text-p-text hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <span
                      className="h-6 w-6 rounded-full shrink-0 ring-2 ring-black/10 dark:ring-white/15"
                      style={{
                        backgroundImage: `linear-gradient(135deg, ${item.swatchPrimary} 0%, ${item.swatchSecondary} 100%)`,
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold">
                        {lang === 'ta' ? item.nameTa : item.name}
                      </p>
                      <p className="truncate text-[10px] text-p-muted">{item.subtitle}</p>
                    </div>
                    {active && <Check className="h-3.5 w-3.5 shrink-0 text-p-accent dark:text-p-accent-soft" />}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
