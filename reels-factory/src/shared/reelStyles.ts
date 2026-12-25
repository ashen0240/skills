export type ReelStyleId =
  | 'minimalistic'
  | 'minimalistic-dark-spotlight'
  | 'blueprint'
  | 'blueprint-light-sheet'
  | 'bouncy'
  | 'tech';

export type CaptionHighlightMode =
  | 'accent-bold-serif'
  | 'blueprint-clean'
  | 'figma-selection-box'
  | 'lime-underline';

export interface ReelStyleTokens {
  id: ReelStyleId;
  isDark: boolean;
  canvasBg: string;
  gridSize: number;
  gridSubdivisions: number;
  gridMajorColor: string;
  gridMinorColor: string;
  ink: string;
  mutedInk: string;
  surfaceBg: string;
  surfaceAltBg: string;
  surfaceBorder: string;
  cardShadow: string;
  accent: string;
  accentSoft: string;
  accentInk: string;
  secondaryAccent: string;
  dangerAccent: string;
  successAccent: string;
  captionMode: CaptionHighlightMode;
  pillActiveBg: string;
  pillActiveBorder: string;
  pillActiveText: string;
  pillInactiveBg: string;
  pillInactiveText: string;
}

export const REEL_FONTS = {
  sans: '"Geist", -apple-system, BlinkMacSystemFont, sans-serif',
  mono: '"Geist Mono", ui-monospace, SFMono-Regular, monospace',
  serif: '"Instrument Serif", Georgia, serif',
} as const;

/**
 * Exact 1080x1920 vertical spatial anatomy reverse-engineered from @reelfactory.dev (DhSXCN0uq96):
 * - Top 0..245px: clean IG top HUD clearance
 * - y = 280px: optional ChapterPillBar
 * - y = 338..500px: borderless upper-third EditorialCaptions
 * - y = 528..1524px: programmatic UI & vector diagram stage
 * - y = 1530..1920px: clean 390px IG bottom HUD clearance
 */
export const REEL_V2_LAYOUT = {
  width: 1080,
  height: 1920,
  pillTop: 280,
  captionTopWithPill: 336,
  captionTopNoPill: 316,
  captionSideMargin: 96,
  stageTop: 524,
  stageBottom: 1508,
  stageHeight: 984,
  stageLeft: 84,
  stageRight: 996,
  stageWidth: 912,
} as const;

export const REEL_STYLES: Record<ReelStyleId, ReelStyleTokens> = {
  minimalistic: {
    id: 'minimalistic',
    isDark: false,
    canvasBg: '#FFFFFF',
    gridSize: 56,
    gridSubdivisions: 1,
    gridMajorColor: 'rgba(15, 23, 42, 0.055)',
    gridMinorColor: 'transparent',
    ink: '#0F172A',
    mutedInk: '#7C8698',
    surfaceBg: '#FFFFFF',
    surfaceAltBg: '#EFF6FF',
    surfaceBorder: '#CBD5E1',
    cardShadow: '0 10px 28px rgba(15, 23, 42, 0.06)',
    accent: '#2563EB',
    accentSoft: '#DBEAFE',
    accentInk: '#FFFFFF',
    secondaryAccent: '#D97757',
    dangerAccent: '#DC2626',
    successAccent: '#16A34A',
    captionMode: 'accent-bold-serif',
    pillActiveBg: '#0F172A',
    pillActiveBorder: '#0F172A',
    pillActiveText: '#FFFFFF',
    pillInactiveBg: '#F1F5F9',
    pillInactiveText: '#94A3B8',
  },
  'minimalistic-dark-spotlight': {
    id: 'minimalistic-dark-spotlight',
    isDark: true,
    canvasBg: '#0B0D13',
    gridSize: 56,
    gridSubdivisions: 1,
    gridMajorColor: 'rgba(148, 163, 184, 0.08)',
    gridMinorColor: 'transparent',
    ink: '#F8FAFC',
    mutedInk: '#7E889B',
    surfaceBg: '#131722',
    surfaceAltBg: '#1E293B',
    surfaceBorder: '#2D3648',
    cardShadow: '0 16px 38px rgba(0, 0, 0, 0.45)',
    accent: '#3B82F6',
    accentSoft: 'rgba(59, 130, 246, 0.18)',
    accentInk: '#FFFFFF',
    secondaryAccent: '#D97757',
    dangerAccent: '#EF4444',
    successAccent: '#22C55E',
    captionMode: 'accent-bold-serif',
    pillActiveBg: '#F8FAFC',
    pillActiveBorder: '#F8FAFC',
    pillActiveText: '#0F172A',
    pillInactiveBg: 'rgba(255,255,255,0.08)',
    pillInactiveText: '#64748B',
  },
  blueprint: {
    id: 'blueprint',
    isDark: true,
    canvasBg: '#081E3F',
    gridSize: 80,
    gridSubdivisions: 5,
    gridMajorColor: 'rgba(125, 185, 255, 0.17)',
    gridMinorColor: 'rgba(125, 185, 255, 0.055)',
    ink: '#F8FAFC',
    mutedInk: '#87A4C4',
    surfaceBg: '#0C2852',
    surfaceAltBg: '#103366',
    surfaceBorder: 'rgba(147, 197, 253, 0.42)',
    cardShadow: '0 16px 36px rgba(2, 10, 24, 0.42)',
    accent: '#38BDF8',
    accentSoft: 'rgba(56, 189, 248, 0.16)',
    accentInk: '#06152D',
    secondaryAccent: '#2563EB',
    dangerAccent: '#FB7185',
    successAccent: '#34D399',
    captionMode: 'blueprint-clean',
    pillActiveBg: 'rgba(37, 99, 235, 0.28)',
    pillActiveBorder: '#38BDF8',
    pillActiveText: '#F8FAFC',
    pillInactiveBg: 'rgba(147, 197, 253, 0.10)',
    pillInactiveText: '#7AA2C8',
  },
  'blueprint-light-sheet': {
    id: 'blueprint-light-sheet',
    isDark: false,
    canvasBg: '#EDF4FC',
    gridSize: 80,
    gridSubdivisions: 5,
    gridMajorColor: 'rgba(37, 99, 235, 0.13)',
    gridMinorColor: 'rgba(37, 99, 235, 0.045)',
    ink: '#0A2246',
    mutedInk: '#5E789B',
    surfaceBg: '#FFFFFF',
    surfaceAltBg: '#DBEAFE',
    surfaceBorder: '#1E3A5F',
    cardShadow: '0 10px 24px rgba(10, 34, 70, 0.07)',
    accent: '#2563EB',
    accentSoft: 'rgba(37, 99, 235, 0.12)',
    accentInk: '#FFFFFF',
    secondaryAccent: '#0284C7',
    dangerAccent: '#E11D48',
    successAccent: '#059669',
    captionMode: 'blueprint-clean',
    pillActiveBg: '#0A2246',
    pillActiveBorder: '#0A2246',
    pillActiveText: '#FFFFFF',
    pillInactiveBg: 'rgba(10, 34, 70, 0.08)',
    pillInactiveText: '#5E789B',
  },
  bouncy: {
    id: 'bouncy',
    isDark: false,
    canvasBg: '#F5F4F0',
    gridSize: 56,
    gridSubdivisions: 1,
    gridMajorColor: 'rgba(24, 24, 27, 0.065)',
    gridMinorColor: 'transparent',
    ink: '#18181B',
    mutedInk: '#78756E',
    surfaceBg: '#FFFFFF',
    surfaceAltBg: '#FFF7ED',
    surfaceBorder: '#DCD9D0',
    cardShadow: '0 14px 32px rgba(24, 24, 27, 0.08)',
    accent: '#EA580C',
    accentSoft: 'rgba(234, 88, 12, 0.11)',
    accentInk: '#FFFFFF',
    secondaryAccent: '#2563EB',
    dangerAccent: '#DC2626',
    successAccent: '#16A34A',
    captionMode: 'figma-selection-box',
    pillActiveBg: '#FFEDD5',
    pillActiveBorder: '#EA580C',
    pillActiveText: '#C2410C',
    pillInactiveBg: '#E7E5DF',
    pillInactiveText: '#85827A',
  },
  tech: {
    id: 'tech',
    isDark: true,
    canvasBg: '#090A0E',
    gridSize: 60,
    gridSubdivisions: 4,
    gridMajorColor: 'rgba(255, 255, 255, 0.07)',
    gridMinorColor: 'rgba(255, 255, 255, 0.024)',
    ink: '#F8FAFC',
    mutedInk: '#8A93A5',
    surfaceBg: '#12151E',
    surfaceAltBg: '#191D29',
    surfaceBorder: 'rgba(255, 255, 255, 0.15)',
    cardShadow: '0 20px 46px rgba(0, 0, 0, 0.56)',
    accent: '#BEF264',
    accentSoft: 'rgba(190, 242, 100, 0.15)',
    accentInk: '#090A0E',
    secondaryAccent: '#38BDF8',
    dangerAccent: '#F43F5E',
    successAccent: '#22C55E',
    captionMode: 'lime-underline',
    pillActiveBg: 'rgba(190, 242, 100, 0.14)',
    pillActiveBorder: '#BEF264',
    pillActiveText: '#BEF264',
    pillInactiveBg: 'rgba(255, 255, 255, 0.07)',
    pillInactiveText: '#64748B',
  },
};
