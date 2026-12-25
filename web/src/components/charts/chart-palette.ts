/**
 * Color-blind-safe Okabe-Ito inspired palette that preserves contrast
 * across both light and dark themes.
 */
export const CHART_PALETTE = {
  blue: '#0072B2',
  orange: '#E69F00',
  green: '#009E73',
  vermilion: '#D55E00',
  purple: '#CC79A7',
  sky: '#56B4E9',
} as const;

export const CHART_SERIES_COLORS = [
  CHART_PALETTE.blue,
  CHART_PALETTE.orange,
  CHART_PALETTE.green,
  CHART_PALETTE.purple,
  CHART_PALETTE.sky,
  CHART_PALETTE.vermilion,
] as const;
