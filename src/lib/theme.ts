import { mdiWeatherNight, mdiWhiteBalanceSunny } from '@mdi/js';

/** The two operating modes. Values are what next-themes stores and writes to <html>. */
export type ThemeValue = 'dark' | 'light';

export interface ThemeOption {
  value: ThemeValue;
  /** Console-facing name, e.g. shown in the status bar and command bar. */
  label: string;
  /** Short form for tight chrome. */
  code: string;
  iconPath: string;
}

export const THEMES: readonly ThemeOption[] = [
  { value: 'dark', label: 'DARK OPS', code: 'DARK', iconPath: mdiWeatherNight },
  { value: 'light', label: 'DAYLIGHT OPS', code: 'DAY', iconPath: mdiWhiteBalanceSunny },
] as const;

export const DEFAULT_THEME: ThemeValue = 'dark';

export function getThemeOption({ value }: { value: string | undefined }): ThemeOption {
  return THEMES.find((theme) => theme.value === value) ?? THEMES[0]!;
}

export function getOppositeTheme({ value }: { value: string | undefined }): ThemeValue {
  return value === 'light' ? 'dark' : 'light';
}
