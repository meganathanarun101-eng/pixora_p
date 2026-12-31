import { ColorPalette } from '../types/pixora';

export interface PaletteOption {
  id: ColorPalette;
  name: string;
  nameTa: string;
  subtitle: string;
  swatchPrimary: string;
  swatchSecondary: string;
  darkBg: string;
  lightBg: string;
}

export const COLOR_PALETTES: PaletteOption[] = [
  {
    id: 'rose',
    name: 'Pixora Rose',
    nameTa: 'பிக்சோரா ரோஸ்',
    subtitle: 'Original pink & violet gradient',
    swatchPrimary: '#FF4B91',
    swatchSecondary: '#8B5CF6',
    darkBg: '#0B0D14',
    lightBg: '#F6F7FB',
  },
  {
    id: 'pine',
    name: 'Emerald Pine',
    nameTa: 'மரகத பைன்',
    subtitle: 'Calm dark-studio sage teal',
    swatchPrimary: '#2E7D6B',
    swatchSecondary: '#66B8A3',
    darkBg: '#0F1312',
    lightBg: '#F7F5F0',
  },
  {
    id: 'gold',
    name: 'Royal Gold',
    nameTa: 'ராயல் கோல்ட்',
    subtitle: 'Warm obsidian & antique gold',
    swatchPrimary: '#C79A3B',
    swatchSecondary: '#FDE047',
    darkBg: '#100E0A',
    lightBg: '#FAF7F1',
  },
  {
    id: 'ocean',
    name: 'Ocean Sapphire',
    nameTa: 'ஓஷன் சஃபையர்',
    subtitle: 'Studio navy & cyan glow',
    swatchPrimary: '#2563EB',
    swatchSecondary: '#06B6D4',
    darkBg: '#0A101A',
    lightBg: '#F3F7FC',
  },
];

export function getPaletteMeta(id: ColorPalette): PaletteOption {
  return COLOR_PALETTES.find((p) => p.id === id) ?? COLOR_PALETTES[1];
}
