import {useAppSelector} from '../store/hooks';

export type ThemeMode = 'light' | 'dark';

export type ColorPalette = {
  background: string;
  backgroundAccent: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  text: string;
  textSecondary: string;
  muted: string;
  accent: string;
  accentSoft: string;
  accentText: string;
  gold: string;
  goldSoft: string;
  border: string;
  danger: string;
  dangerSoft: string;
  success: string;
  skeleton: string;
  overlay: string;
};

export const lightColors: ColorPalette = {
  background: '#F4F6F2',
  backgroundAccent: '#E7EFE9',
  surface: '#FFFFFF',
  surfaceElevated: '#FAFBF9',
  surfaceMuted: '#EDF2EE',
  text: '#152218',
  textSecondary: '#344739',
  muted: '#5D7062',
  accent: '#1E5B37',
  accentSoft: '#E1EFE6',
  accentText: '#FFFFFF',
  gold: '#C5892B',
  goldSoft: '#F8EFE0',
  border: '#DAE3DC',
  danger: '#C63B4B',
  dangerSoft: '#FCEBEC',
  success: '#246B43',
  skeleton: '#E3EAE4',
  overlay: 'rgba(21, 34, 24, 0.06)',
};

export const darkColors: ColorPalette = {
  background: '#0E1611',
  backgroundAccent: '#15231B',
  surface: '#17231B',
  surfaceElevated: '#1F2F25',
  surfaceMuted: '#233529',
  text: '#EDF3EE',
  textSecondary: '#C5D5C9',
  muted: '#8FA595',
  accent: '#52A874',
  accentSoft: '#1E3828',
  accentText: '#08140C',
  gold: '#E2A84B',
  goldSoft: '#2E2617',
  border: '#293B2F',
  danger: '#E86371',
  dangerSoft: '#3A1D22',
  success: '#52A874',
  skeleton: '#223328',
  overlay: 'rgba(255, 255, 255, 0.05)',
};

export const colors = lightColors;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 24,
  pill: 999,
} as const;

export const typography = {
  hero: 32,
  title: 26,
  heading: 19,
  subheading: 16,
  body: 15,
  caption: 12,
} as const;

export function getThemeColors(mode: ThemeMode): ColorPalette {
  return mode === 'dark' ? darkColors : lightColors;
}

export function useAppTheme(): {
  mode: ThemeMode;
  isDark: boolean;
  colors: ColorPalette;
} {
  const mode = useAppSelector(state => state.preferences.mode);
  return {
    mode,
    isDark: mode === 'dark',
    colors: getThemeColors(mode),
  };
}
