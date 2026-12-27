import type { ThemeSettings } from '../../shared/types';

export interface ThemePresetOption {
  id: string;
  label: string;
  description: string;
  theme: ThemeSettings;
}

export const THEME_PRESETS: ThemePresetOption[] = [
  {
    id: 'royal-burgundy',
    label: 'Royal Burgundy & Ivory',
    description: 'Deep bridal burgundy paired with luminous ivory linen and champagne gold.',
    theme: {
      presetId: 'royal-burgundy',
      bgColor: '#FAF7F2',
      surfaceColor: '#FFFFFF',
      textColor: '#231618',
      mutedTextColor: '#6B585B',
      primaryColor: '#5B1422',
      accentColor: '#B38B44',
      emeraldAccent: '#134A3B',
      borderColor: '#E8DED1',
      fontPreset: 'royal-serif',
      buttonStyle: 'sharp-luxury',
      cardLayout: 'gallery-3',
    },
  },
  {
    id: 'palace-emerald',
    label: 'Palace Emerald & Cream',
    description: 'Regal emerald green anchored by sunlit alabaster and antique brass.',
    theme: {
      presetId: 'palace-emerald',
      bgColor: '#F6F8F5',
      surfaceColor: '#FFFFFF',
      textColor: '#12241E',
      mutedTextColor: '#50645D',
      primaryColor: '#0F3D31',
      accentColor: '#B89246',
      emeraldAccent: '#5B1422',
      borderColor: '#DCE5DE',
      fontPreset: 'classic-editorial',
      buttonStyle: 'sharp-luxury',
      cardLayout: 'gallery-3',
    },
  },
  {
    id: 'champagne-crimson',
    label: 'Deep Crimson & Champagne',
    description: 'Celebratory vermilion crimson balanced against soft blush-ivory surfaces.',
    theme: {
      presetId: 'champagne-crimson',
      bgColor: '#FBF6F4',
      surfaceColor: '#FFFFFF',
      textColor: '#291114',
      mutedTextColor: '#725256',
      primaryColor: '#7A1624',
      accentColor: '#C59A4B',
      emeraldAccent: '#194A3D',
      borderColor: '#EEDFD9',
      fontPreset: 'royal-serif',
      buttonStyle: 'soft-rounded',
      cardLayout: 'gallery-3',
    },
  },
  {
    id: 'ivory-heritage',
    label: 'Ivory Heritage & Antique Gold',
    description: 'Warm espresso typography on gallery-white parchment with editorial outlines.',
    theme: {
      presetId: 'ivory-heritage',
      bgColor: '#FCFAF6',
      surfaceColor: '#FFFFFF',
      textColor: '#26201A',
      mutedTextColor: '#6E6358',
      primaryColor: '#3B2822',
      accentColor: '#A9823C',
      emeraldAccent: '#1A4B3D',
      borderColor: '#E7E0D4',
      fontPreset: 'modern-luxe',
      buttonStyle: 'editorial-outline',
      cardLayout: 'spacious-2',
    },
  },
];

export function applyThemeToDocument(theme: ThemeSettings): void {
  const root = document.documentElement;
  root.style.setProperty('--rf-bg', theme.bgColor);
  root.style.setProperty('--rf-surface', theme.surfaceColor);
  root.style.setProperty('--rf-text', theme.textColor);
  root.style.setProperty('--rf-muted', theme.mutedTextColor);
  root.style.setProperty('--rf-primary', theme.primaryColor);
  root.style.setProperty('--rf-accent', theme.accentColor);
  root.style.setProperty('--rf-emerald', theme.emeraldAccent);
  root.style.setProperty('--rf-border', theme.borderColor);

  const fontDisplay =
    theme.fontPreset === 'classic-editorial'
      ? '"Cormorant Garamond", Georgia, serif'
      : theme.fontPreset === 'modern-luxe'
      ? '"DM Sans", -apple-system, sans-serif'
      : '"Cormorant Garamond", Georgia, serif';
  const fontBody =
    theme.fontPreset === 'classic-editorial'
      ? '"DM Sans", -apple-system, sans-serif'
      : '"DM Sans", -apple-system, sans-serif';

  root.style.setProperty('--rf-font-display', fontDisplay);
  root.style.setProperty('--rf-font-body', fontBody);

  const radius =
    theme.buttonStyle === 'soft-rounded'
      ? '8px'
      : theme.buttonStyle === 'editorial-outline'
      ? '0px'
      : '2px';
  root.style.setProperty('--rf-btn-radius', radius);
}
