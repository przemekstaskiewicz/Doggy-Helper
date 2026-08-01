/**
 * Skala odstępów oparta na module 4 px.
 * Każdy margines i padding w aplikacji pochodzi stąd.
 */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
} as const;

export type SpacingToken = keyof typeof spacing;

/** Minimalny rozmiar celu dotykowego zalecany przez obie platformy. */
export const MIN_TOUCH_TARGET = 44;
