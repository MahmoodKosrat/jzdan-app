// Jzdan design tokens, taken from the Figma colour styles (moodboard) and the final screen PNGs.
const light = {
  primary: '#0F766E',
  primaryDark: '#115E59',
  primarySoft: '#E6F4F1',
  accent: '#0F766E', // teal used as text / icons on a surface
  background: '#F7F8FA',
  surface: '#FFFFFF',
  ink: '#172B2A',
  muted: '#52635F',
  line: '#DDE5E2',
  warm: '#F2C66D',
  success: '#166534',
  successSoft: '#E8F5EC',
  error: '#B42318',
  onError: '#FFFFFF',
  outside: '#E9EEEC', // desktop area around the phone-width column
};

const dark: typeof light = {
  primary: '#0F766E',
  primaryDark: '#115E59',
  primarySoft: '#143B37',
  accent: '#5EEAD4',
  background: '#0F1716',
  surface: '#182321',
  ink: '#ECF3F1',
  muted: '#A7B8B3',
  line: '#31423E',
  warm: '#F2C66D',
  success: '#4ADE80',
  successSoft: '#143524',
  error: '#F87171',
  onError: '#2A0A08',
  outside: '#070B0A',
};

export const palettes = { light, dark };
export type Colors = typeof light;

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};

export const type = {
  amount: { fontFamily: fonts.bold, fontSize: 32, lineHeight: 40 },
  title: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 30 },
  heading: { fontFamily: fonts.semibold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 22 },
  bodyMedium: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 22 },
  button: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 },
  small: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20 },
  label: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20 },
  overline: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16, letterSpacing: 1, textTransform: 'uppercase' as const },
  tab: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
};

export const radius = { small: 12, medium: 16, card: 20, large: 24 };
export const MAX_WIDTH = 430;
