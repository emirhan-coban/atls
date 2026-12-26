// ==============================================================================
// ATLS DESIGN SYSTEM — petrol on warm paper (light) and on deep sea (dark)
// Canvas   — off-white paper / near-black petrol
// Surfaces — plain cards and hairlines; `glass` is kept for floating layers
// Accent   — petrol: main actions, visited countries, links
// Flag     — orange, only for the flag planted on the newest country (and the brand mark)
// ==============================================================================

export const darkColors = {
  canvas: {
    base: '#0B1718',        // App background
    raised: '#0F1E20',      // Secondary surface
    surface: '#142628',     // Card backdrop
    elevated: '#1A2F31',    // Sheets, popovers
  },

  glass: {
    fill: 'rgba(226, 244, 240, 0.06)',
    fillStrong: 'rgba(226, 244, 240, 0.10)',
    fillActive: 'rgba(226, 244, 240, 0.15)',
    border: 'rgba(226, 244, 240, 0.14)',
    borderSoft: 'rgba(226, 244, 240, 0.06)',
    hairline: 'rgba(226, 244, 240, 0.10)',      // default 1px divider / card outline
    borderStrong: 'rgba(226, 244, 240, 0.22)',
    tint: 'rgba(15, 30, 32, 0.94)',   // scrim laid over BlurView
    scrimRgb: '18, 35, 37',            // rgb of the scrim GlassCard lays over the blur
    scrimOpacity: 0.9,                // how strongly that scrim covers the blur
    blurTint: 'dark' as 'dark' | 'light',
    blur: 40,                         // default BlurView intensity
  },

  accent: {
    base: '#5CC2BC',
    light: '#86D8D2',       // text-safe tone of the accent
    deep: '#2E8D88',
    glow: 'rgba(92, 194, 188, 0.25)',
    tint: 'rgba(92, 194, 188, 0.12)',
    border: 'rgba(92, 194, 188, 0.35)',
    onAccent: '#06201F',    // text/icons placed on solid accent
  },

  /** The flag on the newest country, and nothing else. */
  flag: '#FF7A42',

  // TEXT
  text: {
    primary: '#F4F1EA',
    soft: '#DDE5E3',
    secondary: '#A3B8B7',
    muted: '#97ACAB',
    faint: '#8CA2A1',     // placeholders and hints: kept at WCAG AA (4.5:1) on every dark surface
  },

  // Translucent panels that sit above content without blur
  panel: {
    base: 'rgba(15, 30, 32, 0.92)',
    raised: 'rgba(26, 47, 49, 0.96)',
  },

  // STATUS — one petrol family; the globe has its own copy below
  status: {
    visited: {
      color: '#5CC2BC',
      bright: '#86D8D2',
      deep: '#2E8D88',
      light: 'rgba(92, 194, 188, 0.12)',
      border: 'rgba(92, 194, 188, 0.30)',
    },
    lived: {
      color: '#F4F1EA',              // Lived: ink, the strongest tone of the theme
      bright: '#FFFFFF',
      light: 'rgba(244, 241, 234, 0.12)',
      border: 'rgba(244, 241, 234, 0.30)',
    },
    want: {
      color: '#A3B8B7',              // Wishlist: quiet, "not yet"
      light: 'rgba(163, 184, 183, 0.10)',
      border: 'rgba(163, 184, 183, 0.32)',
    },
  },

  danger: '#F1736B',
  dangerDeep: '#D2453D',
  dangerTint: 'rgba(241, 115, 107, 0.12)',
  dangerBorder: 'rgba(241, 115, 107, 0.30)',

  // Scrim behind modals and sheets
  overlay: 'rgba(0, 0, 0, 0.55)',

  /** Two-tone globe and flat maps: sea, land, and the three statuses on top. */
  map: {
    ocean: '#17383B',
    oceanEdge: '#0F282A',
    land: '#2F6265',
    landDim: '#234B4E',
    border: '#1D474A',
    visited: '#74D6CF',
    lived: '#F4F1EA',
    want: '#0B1718',       // wishlist is a hole in the land, in the page colour
    wantEdge: '#74D6CF',
  },

  // Continents — kept distinct from the petrol status roles where possible
  continents: {
    europe: {
      name: 'Europe',
      primary: '#3B82F6',
      gradient: ['#60A5FA', '#2563EB'],
      bg: 'rgba(59, 130, 246, 0.10)',
      text: '#93C5FD',
      border: 'rgba(59, 130, 246, 0.25)',
    },
    asia: {
      name: 'Asia',
      primary: '#C98A2B',
      gradient: ['#E2AE5C', '#B87514'],
      bg: 'rgba(201, 138, 43, 0.10)',
      text: '#E2B566',
      border: 'rgba(201, 138, 43, 0.25)',
    },
    americas: {
      name: 'Americas',
      primary: '#10B981',
      gradient: ['#34D399', '#059669'],
      bg: 'rgba(16, 185, 129, 0.10)',
      text: '#6EE7B7',
      border: 'rgba(16, 185, 129, 0.25)',
    },
    africa: {
      name: 'Africa',
      primary: '#E06D53',
      gradient: ['#F0907B', '#C2410C'],
      bg: 'rgba(224, 109, 83, 0.10)',
      text: '#F0907B',
      border: 'rgba(224, 109, 83, 0.25)',
    },
    oceania: {
      name: 'Oceania',
      primary: '#06B6D4',
      gradient: ['#22D3EE', '#0891B2'],
      bg: 'rgba(6, 182, 212, 0.10)',
      text: '#67E8F9',
      border: 'rgba(6, 182, 212, 0.25)',
    },
    antarctica: {
      name: 'Antarctica',
      primary: '#94A3B8',
      gradient: ['#CBD5E1', '#64748B'],
      bg: 'rgba(148, 163, 184, 0.10)',
      text: '#E2E8F0',
      border: 'rgba(148, 163, 184, 0.25)',
    },
  },

  gradients: {
    canvas: ['#0B1718', '#0F1E20', '#142628'],
    accent: ['#5CC2BC', '#2E8D88'],
    glassCard: ['rgba(226, 244, 240, 0.07)', 'rgba(226, 244, 240, 0.02)'],
  },

  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
};

export type ColorsType = typeof darkColors;

// ==============================================================================
// LIGHT THEME — warm paper canvas, same roles as the dark palette.
// ==============================================================================
export const lightColors: ColorsType = {
  canvas: {
    base: '#FAF8F3',
    raised: '#FDFCF9',
    surface: '#FFFFFF',
    elevated: '#FFFFFF',
  },

  glass: {
    fill: 'rgba(92, 78, 44, 0.06)',
    fillStrong: 'rgba(92, 78, 44, 0.09)',
    fillActive: 'rgba(92, 78, 44, 0.14)',
    border: 'rgba(15, 46, 48, 0.12)',
    borderSoft: 'rgba(15, 46, 48, 0.06)',
    hairline: 'rgba(15, 46, 48, 0.09)',
    borderStrong: 'rgba(15, 46, 48, 0.20)',
    tint: 'rgba(255, 255, 255, 0.96)',
    scrimRgb: '255, 255, 255',
    scrimOpacity: 0.94,
    blurTint: 'light',
    blur: 40,
  },

  accent: {
    base: '#0E6A6C',
    light: '#0E6A6C',
    deep: '#0A4F51',
    glow: 'rgba(14, 106, 108, 0.20)',
    tint: 'rgba(14, 106, 108, 0.09)',
    border: 'rgba(14, 106, 108, 0.32)',
    onAccent: '#FFFFFF',
  },

  flag: '#F26B35',

  text: {
    primary: '#0F2E30',
    soft: '#1F4143',
    secondary: '#4B5F61',
    muted: '#566A6C',
    faint: '#5E7173',     // AA (4.5:1) on every light surface
  },

  panel: {
    base: 'rgba(255, 255, 255, 0.92)',
    raised: 'rgba(255, 255, 255, 0.97)',
  },

  status: {
    visited: {
      color: '#0E6A6C',
      bright: '#0B5759',
      deep: '#0A4F51',
      light: 'rgba(14, 106, 108, 0.09)',
      border: 'rgba(14, 106, 108, 0.30)',
    },
    lived: {
      color: '#0F2E30',
      bright: '#0F2E30',
      light: 'rgba(15, 46, 48, 0.09)',
      border: 'rgba(15, 46, 48, 0.30)',
    },
    want: {
      color: '#4F7475',
      light: 'rgba(79, 116, 117, 0.09)',
      border: 'rgba(79, 116, 117, 0.32)',
    },
  },

  danger: '#B83228',
  dangerDeep: '#9C271F',
  dangerTint: 'rgba(184, 50, 40, 0.09)',
  dangerBorder: 'rgba(184, 50, 40, 0.28)',

  overlay: 'rgba(15, 30, 32, 0.42)',

  map: {
    ocean: '#DFEFEC',
    oceanEdge: '#C9E1DD',
    land: '#9CCAC4',
    landDim: '#BEDDD8',
    border: '#BEDDD8',
    visited: '#0E6A6C',
    lived: '#0F2E30',
    want: '#FFFFFF',
    wantEdge: '#0E6A6C',
  },

  continents: {
    europe: { ...darkColors.continents.europe, text: '#1D4ED8' },
    asia: { ...darkColors.continents.asia, text: '#8A5A12' },
    americas: { ...darkColors.continents.americas, text: '#047857' },
    africa: { ...darkColors.continents.africa, text: '#C2410C' },
    oceania: { ...darkColors.continents.oceania, text: '#0E7490' },
    antarctica: { ...darkColors.continents.antarctica, text: '#475569' },
  },

  gradients: {
    canvas: ['#FAF8F3', '#FDFCF9', '#FFFFFF'],
    accent: ['#1B8486', '#0A4F51'],
    glassCard: ['rgba(255, 255, 255, 0.95)', 'rgba(255, 255, 255, 0.75)'],
  },

  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
};

/** Static dark palette. Prefer `useTheme().colors` in components so they follow the theme. */
export const colors = darkColors;
