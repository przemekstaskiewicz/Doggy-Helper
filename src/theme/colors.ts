/**
 * Paleta aplikacji. Jedyne miejsce, w którym pojawiają się wartości kolorów.
 * Nigdy nie wpisuj koloru bezpośrednio w StyleSheet.
 */
export const colors = {
  // Marka — spokojna zieleń, bez skojarzeń z alarmem medycznym
  primary: '#2F855A',
  primaryDark: '#276749',
  primaryLight: '#C6F6D5',
  primarySurface: '#E8F3EF',

  // Tła
  background: '#FFFFFF',
  surface: '#F7F9F8',
  surfaceRaised: '#FFFFFF',
  backdrop: 'rgba(26, 32, 44, 0.45)',

  // Tekst
  text: '#1A202C',
  textSecondary: '#4A5568',
  textMuted: '#718096',
  textInverse: '#FFFFFF',
  textDisabled: '#A0AEC0',

  // Obramowania
  border: '#E2E8F0',
  borderStrong: '#CBD5E0',
  borderFocus: '#2F855A',

  // Stany
  danger: '#C53030',
  dangerSurface: '#FED7D7',
  warning: '#B7791F',
  warningSurface: '#FEEBC8',
  success: '#2F855A',
  successSurface: '#C6F6D5',
  info: '#2B6CB0',
  infoSurface: '#BEE3F8',

  // Elementy wyłączone
  disabled: '#EDF2F7',
} as const;

export type ColorToken = keyof typeof colors;
