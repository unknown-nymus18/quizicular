// The web app's design tokens (web/src/styles/theme.css). Keep the two in step.
export type Scheme = 'light' | 'dark';

/** A colour that is used at several strengths, e.g. plum(0.5). */
const withOpacity = (rgb: string) => (opacity: number) => `rgba(${rgb}, ${opacity})`;

// Same in both modes
const shared = {
  indigo: '#4f46e5',
  indigoDeep: '#3730a3',
  amber: '#f59e0b',
};

const light = {
  ...shared,

  // Backgrounds
  page: 'linear-gradient(135deg, #faf5fe, #fbf0f6)',
  pageSolid: '#faf3fb',
  band: '#f3e8ff',
  surface: '#ffffff',
  surfaceHover: '#f5f7ff',
  fieldSoft: '#fafafc',

  // Text
  text: '#000000',
  textSoft: '#444444',
  heading: '#111827',
  body: '#2d3748',
  muted: '#64748b',
  accent: '#4f46e5',

  // Black buttons, which turn light in dark mode
  strong: '#000000',
  onStrong: '#ffffff',

  // Lines
  line: '#e2e8f0',
  lineStrong: '#c8c8d2',

  // Right, wrong and notice messages
  right: '#276749',
  rightBg: '#f0fff4',
  wrong: '#c53030',
  wrongBg: '#fff5f5',
  errorBg: '#fed7d7',
  errorLine: '#feb2b2',
  notice: '#92400e',
  noticeBg: '#fffbeb',

  plum: withOpacity('62, 50, 88'),

  // The layers of LiquidGlass. Only the mobile app has these.
  glass: {
    tint: 'rgba(255, 255, 255, 0.45)',
    // Stands in for the blur on phones that can't do it
    frosted: 'rgba(255, 255, 255, 0.94)',
    sheen:
      'linear-gradient(160deg, rgba(255, 255, 255, 0.55), rgba(255, 255, 255, 0) 45%, rgba(255, 255, 255, 0.25))',
    line: 'rgba(255, 255, 255, 0.7)',
    rim: 'inset 0 1px 2px rgba(255, 255, 255, 0.9), inset 0 -2px 6px rgba(62, 50, 88, 0.08)',
    shadow: '0 8px 24px rgba(62, 50, 88, 0.18), 0 1px 3px rgba(62, 50, 88, 0.12)',
    // The light under your finger
    glow: 'radial-gradient(circle at center, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0) 70%)',
    dropletShadow: '0 4px 14px rgba(62, 50, 88, 0.2)',
  },
};

export type Colors = typeof light;

const dark: Colors = {
  ...shared,

  page: 'linear-gradient(135deg, #15132b, #1c1631)',
  pageSolid: '#18142e',
  band: '#251f47',
  surface: '#221f3d',
  surfaceHover: '#2d2957',
  fieldSoft: '#1d1a36',

  text: '#f3f1fb',
  textSoft: '#c2bed6',
  heading: '#f3f1fb',
  body: '#e4e1f2',
  muted: '#aaa6c2',
  accent: '#a5b4fc',

  strong: '#f3f1fb',
  onStrong: '#15132b',

  line: '#3b3763',
  lineStrong: '#5b5688',

  right: '#7ee2a8',
  rightBg: '#17352a',
  wrong: '#ff9b9b',
  wrongBg: '#3f1d2b',
  errorBg: '#3f1d2b',
  errorLine: '#7d3546',
  notice: '#fcd58a',
  noticeBg: '#3a2f17',

  plum: withOpacity('226, 220, 250'),

  glass: {
    tint: 'rgba(34, 31, 61, 0.5)',
    frosted: 'rgba(34, 31, 61, 0.95)',
    sheen:
      'linear-gradient(160deg, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0) 45%, rgba(255, 255, 255, 0.06))',
    line: 'rgba(255, 255, 255, 0.16)',
    rim: 'inset 0 1px 2px rgba(255, 255, 255, 0.25), inset 0 -2px 6px rgba(0, 0, 0, 0.2)',
    shadow: '0 8px 24px rgba(0, 0, 0, 0.4), 0 1px 3px rgba(0, 0, 0, 0.3)',
    // The light under your finger
    glow: 'radial-gradient(circle at center, rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0) 70%)',
    dropletShadow: '0 4px 14px rgba(0, 0, 0, 0.35)',
  },
};

export const palettes: Record<Scheme, Colors> = { light, dark };

/**
 * One family per weight, loaded in app/_layout.tsx. Pick the weight with
 * fontFamily, not fontWeight, or Android draws a fake bold on top.
 */
export const fonts = {
  heading: 'Gabarito_700Bold',
  headingSemiBold: 'Gabarito_600SemiBold',
  body: 'AtkinsonHyperlegibleNext_400Regular',
  medium: 'AtkinsonHyperlegibleNext_500Medium',
  semiBold: 'AtkinsonHyperlegibleNext_600SemiBold',
  bold: 'AtkinsonHyperlegibleNext_700Bold',
};
