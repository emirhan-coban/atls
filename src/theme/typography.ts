/**
 * Brand faces, loaded in App.tsx: Bricolage Grotesque for headings, DM Sans for everything else.
 * `displayHeavy` and `displayItalic` are older names: the family has no italic, so an "italic" accent is told apart
 * by its colour or size only.
 */
export const fonts = {
  display: 'BricolageGrotesque_700Bold',
  displayHeavy: 'BricolageGrotesque_700Bold',
  displayItalic: 'BricolageGrotesque_700Bold',
  body: 'DMSans_400Regular',
  bodyMedium: 'DMSans_500Medium',
  bodyBold: 'DMSans_700Bold',
};

/** The DM Sans file for a font weight. */
export function bodyFont(weight?: string | number): string {
  const w = weight === 'bold' ? 700 : Number(weight) || 400;
  return w >= 600 ? fonts.bodyBold : w >= 500 ? fonts.bodyMedium : fonts.body;
}

export const typography = {
  fontSize: {
    xxs: 10,
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
  },
  lineHeight: {
    tight: 1.15,
    normal: 1.35,
    relaxed: 1.5,
  },
  fontWeight: {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
    black: '900' as const,
  },
  letterSpacing: {
    tighter: -0.8,
    tight: -0.4,
    normal: 0,
    wide: 0.6,
    wider: 1.2,
    widest: 2.0,
  },
};

export type TypographyType = typeof typography;
