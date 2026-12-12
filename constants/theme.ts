// Design tokens. Every colour in the app comes from here (screens never hard-code one).
// Neutrals are pure greys: no warm tint in light, no blue tint in dark.
// Blue (primary) means one thing only: the main action.

export type Palette = {
  // Surfaces
  bg: string; // page
  card: string; // cards and inputs, sits on bg
  cardAlt: string; // raised: icon wells, chips, image placeholders
  line: string; // borders and dividers
  // Text, 4 levels (all pass WCAG AA on bg, card and cardAlt; disabled is exempt)
  text: string; // headings and labels
  textSoft: string; // body
  textMuted: string; // captions, hints, meta
  textDisabled: string;
  // Main action
  primary: string; // button fills, selection, progress
  primaryDark: string; // pressed / gradient end
  onPrimary: string; // text and icons on primary
  link: string; // text links and "Change", "Edit"
  // Status
  danger: string;
  dangerSoft: string;
  dangerFill: string; // background of a red button (white text on it)
  warn: string;
  warnSoft: string;
  success: string;
  // Over photos and video (same in both modes)
  onMedia: string;
  onMediaSoft: string; // secondary text over photos
  scrim: string; // dark badge behind text on a photo
  scrimSoft: string;
  scrimStrong: string; // bottom of full-bleed photos (welcome)
  mediaChip: string; // light round play button over video
  onMediaChip: string;
  veil: string; // page-coloured cover over a busy/locked item
  shimmer: string; // moving highlight on loading images
  cutoutBg: string; // behind a cut-out product (always white, like the export)
  checker: [string, string]; // transparency grid
  mediaBg: string; // behind a video before it loads
  // Overlays and chrome
  overlay: string; // behind sheets and dialogs
  shadow: string;
  tabBar: string;
  tabBarBorder: string;
  inverse: string; // dark chip on light (and the reverse): toasts, dev menu
  onInverse: string;
  switchOn: string;
  switchOff: string;
  proInk: string; // text on the Pro gradient
};

export const light: Palette = {
  bg: '#F5F5F5',
  card: '#FFFFFF',
  cardAlt: '#EFEFEF',
  line: '#E5E5E5',
  text: '#171717',
  textSoft: '#525252',
  textMuted: '#666666',
  textDisabled: '#A3A3A3',
  primary: '#375DAA',
  primaryDark: '#1E2F57',
  onPrimary: '#FFFFFF',
  link: '#375DAA',
  danger: '#B42318',
  dangerSoft: '#FDECEA',
  dangerFill: '#B42318',
  warn: '#8A5300',
  warnSoft: '#FFF4DB',
  success: '#1E7F4A',
  onMedia: '#FFFFFF',
  scrim: 'rgba(0,0,0,0.55)',
  scrimSoft: 'rgba(0,0,0,0.3)',
  onMediaSoft: 'rgba(255,255,255,0.82)',
  scrimStrong: 'rgba(0,0,0,0.88)',
  mediaChip: 'rgba(255,255,255,0.92)',
  onMediaChip: '#171717',
  veil: 'rgba(245,245,245,0.72)',
  shimmer: 'rgba(255,255,255,0.55)',
  cutoutBg: '#FFFFFF',
  checker: ['#FFFFFF', '#E5E5E5'],
  mediaBg: '#171717',
  overlay: 'rgba(0,0,0,0.4)',
  shadow: '#000000',
  tabBar: 'rgba(255,255,255,0.94)',
  tabBarBorder: 'rgba(0,0,0,0.06)',
  inverse: '#171717',
  onInverse: '#F5F5F5',
  switchOn: '#34C759',
  switchOff: '#E3E3E3',
  proInk: '#12213D',
};

export const dark: Palette = {
  bg: '#0A0A0A',
  card: '#161616',
  cardAlt: '#1F1F1F',
  line: '#2A2A2A',
  text: '#F5F5F5',
  textSoft: '#A3A3A3',
  textMuted: '#8A8A8A',
  textDisabled: '#525252',
  primary: '#3E66BD',
  primaryDark: '#2A4A8F',
  onPrimary: '#FFFFFF',
  link: '#86A6EC',
  danger: '#F28B82',
  dangerSoft: '#2A1715',
  dangerFill: '#C5221F',
  warn: '#F5C26B',
  warnSoft: '#2A2112',
  success: '#4CC38A',
  onMedia: '#FFFFFF',
  scrim: 'rgba(0,0,0,0.6)',
  scrimSoft: 'rgba(0,0,0,0.35)',
  onMediaSoft: 'rgba(255,255,255,0.82)',
  scrimStrong: 'rgba(0,0,0,0.9)',
  mediaChip: 'rgba(255,255,255,0.92)',
  onMediaChip: '#171717',
  veil: 'rgba(10,10,10,0.72)',
  shimmer: 'rgba(255,255,255,0.08)',
  cutoutBg: '#FFFFFF',
  checker: ['#2A2A2A', '#1F1F1F'],
  mediaBg: '#000000',
  overlay: 'rgba(0,0,0,0.6)',
  shadow: '#000000',
  tabBar: 'rgba(28,28,28,0.96)',
  tabBarBorder: 'rgba(255,255,255,0.08)',
  inverse: '#F5F5F5',
  onInverse: '#171717',
  switchOn: '#30D158',
  switchOff: '#39393D',
  proInk: '#12213D',
};

// Pro: the exact web gradient (Replix-AI v2: bg-gradient-to-b from-[#d0ffb6] to-[#ffebc9]),
// top to bottom, with navy text. One token for every Pro element. Same in light and dark.
export const proGradient = ['#D0FFB6', '#FFEBC9'] as const;
export const proGradientDir = { start: { x: 0, y: 0 }, end: { x: 0, y: 1 } } as const;
// Selected plan card on the paywall uses the same gradient.
export const proSoftGradient = proGradient;
// Third-party brand colours and iOS-style setting icon tints. Content, not theme: same in both modes.
export const brandColors = { shopify: '#95BF47' } as const;
export const settingTint = { video: '#5856D6', ready: '#007AFF', failed: '#FF3B30', low: '#FF9500', billing: '#34C759', tips: '#AF52DE' } as const;

// Main action button (web v2-brand-fill, simplified to its two ends).
export const primaryGradient = ['#3F61A9', '#1E2F57'] as const;

export const font = {
  headReg: 'Archivo_400Regular',
  head: 'Archivo_500Medium',
  headBold: 'Archivo_600SemiBold',
  body: 'Inter_400Regular',
  bodyMed: 'Inter_500Medium',
  bodySemi: 'Inter_600SemiBold',
  // Figma uses Inter Tight for big subtitles (sign-in screens, paywall).
  tight: 'InterTight_400Regular',
  tightMed: 'InterTight_500Medium',
  tightSemi: 'InterTight_600SemiBold',
};

// Spacing scale. Between sections: xl/xxl. Inside a section: sm/md. Never in-between values.
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

// Type scale (size / line height / weight). Colour comes from the text level, see T in ui.tsx.
//   hero    34/40 Archivo 500  onboarding and empty-state heroes
//   h1      28/34 Archivo 500  page title
//   h2      22/28 Archivo 600  section title
//   h3      18/24 Archivo 500  card title
//   title   18/24 Archivo 500  big list item
//   label   16/22 Archivo 500  item label (inside a section)
//   bodyMed 16/22 Inter 500    emphasised body, values
//   body    16/22 Inter 400    body text (soft colour)
//   small   14/20 Inter 400    secondary text (soft colour)
//   tiny    12/16 Inter 500    captions and meta (muted colour)

export const radius = { card: 16, button: 999, chip: 20, tile: 12, sheet: 28 };
export const pad = 20;

// Eased fade: many stops on a smooth curve, so the edge has no visible bands.
// Returns colours from `hex` fully transparent (t=0) to solid (t=1).
export function easedFade(hex: string, steps = 16): { colors: string[]; locations: number[] } {
  const colors: string[] = [];
  const locations: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = t * t * (3 - 2 * t); // smoothstep
    colors.push(hex + Math.round(a * 255).toString(16).padStart(2, '0'));
    locations.push(t);
  }
  return { colors, locations };
}
