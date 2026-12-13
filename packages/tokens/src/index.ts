// Eluan Design System - Token Exports
// Three-layer architecture: Primitives → Modes → Themes
// For CSS variable usage, import "@eluan/tokens/css"

// ============================================
// Available Modes
// ============================================

export const modes = ["light", "dim", "dark"] as const
export type Mode = (typeof modes)[number]

// ============================================
// Available Themes
// ============================================

// `eluan` is the only built-in theme. Everything else is a consumer theme
// built with createTheme() from @eluan/core or @eluan/theme-generator.
export const themes = ["eluan"] as const
export type Theme = (typeof themes)[number]

// ============================================
// Available Spacing Scales
// ============================================

export const spacingScales = ["compact", "standard", "wide"] as const
export type SpacingScale = (typeof spacingScales)[number]

// ============================================
// Available Curve Scales
// ============================================

export const curveScales = ["sharp", "slight", "sweeping"] as const
export type CurveScale = (typeof curveScales)[number]

// ============================================
// Color Palette Names
// ============================================

export const colorPalettes = [
  "blazeorange",
  "bluechill",
  "blueribbon",
  "bostonblue",
  "cerise",
  "concrete",
  "crimson",
  "electriclime",
  "electricviolet",
  "forestgreen",
  "gossamer",
  "lochmara",
  "maitai",
  "mono",
  "purpleheart",
  "redviolet",
  "rockspray",
  "seagreen",
  "teak",
  "torchred",
  "violeteggplant",
] as const
export type ColorPalette = (typeof colorPalettes)[number]

// ============================================
// Color Shade Scale
// ============================================

export const colorShades = [
  "50",
  "100",
  "200",
  "300",
  "400",
  "500",
  "600",
  "700",
  "800",
  "900",
  "950",
] as const
export type ColorShade = (typeof colorShades)[number]

// Mono and concrete have an extra "0" shade for pure white
export const monoShades = ["0", ...colorShades] as const
export type MonoShade = (typeof monoShades)[number]

// ============================================
// Primitive Color Values (Layer 1)
// Hex values for cross-platform usage (native, etc.)
// ============================================

export const primitiveColors = {
  blazeorange: {
    50: "#fff6ed",
    100: "#ffead3",
    200: "#ffd1a7",
    300: "#ffaf69",
    400: "#ff7900",
    500: "#ff5100",
    600: "#fd2900",
    700: "#d11600",
    800: "#a61a00",
    900: "#842007",
    950: "#470d04",
  },
  bluechill: {
    50: "#edfefd",
    100: "#cbfbfa",
    200: "#99f6f5",
    300: "#3decef",
    400: "#00d6e0",
    500: "#00bbc9",
    600: "#0096a9",
    700: "#007888",
    800: "#00606e",
    900: "#00505c",
    950: "#00333d",
  },
  blueribbon: {
    50: "#eff6ff",
    100: "#dbeaff",
    200: "#bedaff",
    300: "#8dc4ff",
    400: "#529fff",
    500: "#317aff",
    600: "#2355ff",
    700: "#213eef",
    800: "#2135bf",
    900: "#1f3593",
    950: "#182258",
  },
  bostonblue: {
    50: "#ecfdff",
    100: "#d2f8ff",
    200: "#a6f0ff",
    300: "#57e4ff",
    400: "#00cdfa",
    500: "#00b4e5",
    600: "#008fc2",
    700: "#00729c",
    800: "#005d7e",
    900: "#0a4d69",
    950: "#043247",
  },
  cerise: {
    50: "#fdf2f6",
    100: "#fce7ef",
    200: "#fbcfe0",
    300: "#fba7c7",
    400: "#f76da2",
    500: "#f14285",
    600: "#df2066",
    700: "#bf1751",
    800: "#9d1945",
    900: "#821d3e",
    950: "#4d0c20",
  },
  concrete: {
    0: "#ffffff",
    50: "#fafbf9",
    100: "#eef0eb",
    200: "#d7dace",
    300: "#bfc4b1",
    400: "#a7ae93",
    500: "#909876",
    600: "#757d5e",
    700: "#5a6048",
    800: "#3f4332",
    900: "#2c2f23",
    950: "#1b1d15",
  },
  crimson: {
    50: "#fdf2f2",
    100: "#fde3e4",
    200: "#fcccce",
    300: "#fca5a9",
    400: "#f96c74",
    500: "#f33f4b",
    600: "#df1d30",
    700: "#bb1727",
    800: "#9a1b26",
    900: "#7f1f27",
    950: "#450c10",
  },
  electriclime: {
    50: "#f9fee2",
    100: "#f1fcbf",
    200: "#e2f87e",
    300: "#ccf100",
    400: "#b3e200",
    500: "#98cb00",
    600: "#79a200",
    700: "#5e7a00",
    800: "#4d6100",
    900: "#425100",
    950: "#222d00",
  },
  electricviolet: {
    50: "#f9f5ff",
    100: "#f2e8fe",
    200: "#e7d5ff",
    300: "#d7b4ff",
    400: "#bd7fff",
    500: "#a750ff",
    600: "#9329f4",
    700: "#7d1ad5",
    800: "#6a1eac",
    900: "#561d88",
    950: "#390b63",
  },
  forestgreen: {
    50: "#eeffec",
    100: "#d6ffd5",
    200: "#adffad",
    300: "#60fd6a",
    400: "#00ed00",
    500: "#00d500",
    600: "#00ae00",
    700: "#008700",
    800: "#006a00",
    900: "#005806",
    950: "#003102",
  },
  gossamer: {
    50: "#effefa",
    100: "#c5fdf1",
    200: "#87fae4",
    300: "#00f0d5",
    400: "#00d9be",
    500: "#00bea8",
    600: "#00998a",
    700: "#007a70",
    800: "#00615b",
    900: "#00504b",
    950: "#00302f",
  },
  lochmara: {
    50: "#f0f9ff",
    100: "#def1ff",
    200: "#b8e5ff",
    300: "#77d2ff",
    400: "#00b8ff",
    500: "#00a0fb",
    600: "#007fdb",
    700: "#0066b4",
    800: "#005693",
    900: "#014877",
    950: "#072d4d",
  },
  maitai: {
    50: "#fefaef",
    100: "#fdf1d4",
    200: "#fbe1a6",
    300: "#f9cd75",
    400: "#f4b24b",
    500: "#ef973f",
    600: "#d57634",
    700: "#ae562c",
    800: "#8c4426",
    900: "#713923",
    950: "#3f1d0f",
  },
  mono: {
    0: "#ffffff",
    50: "#fafafa",
    100: "#f5f5f5",
    200: "#e5e5e5",
    300: "#d4d4d4",
    400: "#a1a1a1",
    500: "#737373",
    600: "#525252",
    700: "#404040",
    800: "#262626",
    900: "#171717",
    950: "#0a0a0a",
  },
  purpleheart: {
    50: "#f0f2ff",
    100: "#e4e7ff",
    200: "#ced2ff",
    300: "#aeb3ff",
    400: "#8b85ff",
    500: "#715aff",
    600: "#6032f9",
    700: "#5225dc",
    800: "#4324b2",
    900: "#3a278b",
    950: "#231854",
  },
  redviolet: {
    50: "#fcf4fe",
    100: "#fae8f6",
    200: "#f7d0ee",
    300: "#f5aae2",
    400: "#f06fcc",
    500: "#e944b7",
    600: "#d62098",
    700: "#b7177b",
    800: "#971965",
    900: "#7c1d55",
    950: "#4d0b32",
  },
  rockspray: {
    50: "#fff6ef",
    100: "#feebda",
    200: "#fdd584",
    300: "#fdb782",
    400: "#f88b4a",
    500: "#f66e31",
    600: "#e65527",
    700: "#bd4122",
    800: "#963621",
    900: "#78301f",
    950: "#40160e",
  },
  seagreen: {
    50: "#eafef4",
    100: "#ccfbe3",
    200: "#9cf6cd",
    300: "#44ecb2",
    400: "#00d88d",
    500: "#00c078",
    600: "#009b62",
    700: "#007c53",
    800: "#006243",
    900: "#00503a",
    950: "#002d22",
  },
  teak: {
    50: "#fcfbf3",
    100: "#f9f7e0",
    200: "#f6ecc2",
    300: "#eedda2",
    400: "#e0c787",
    500: "#ceaf78",
    600: "#ac8b5f",
    700: "#876747",
    800: "#6d503a",
    900: "#5a4231",
    950: "#332319",
  },
  torchred: {
    50: "#fff1f1",
    100: "#ffe0e0",
    200: "#ffc5c5",
    300: "#ff999a",
    400: "#ff4855",
    500: "#ff0000",
    600: "#fd0000",
    700: "#d30000",
    800: "#ad0000",
    900: "#8e0002",
    950: "#4d0000",
  },
  violeteggplant: {
    50: "#fcf4fe",
    100: "#f9e9fd",
    200: "#f3d2fa",
    300: "#eeadf9",
    400: "#e578f5",
    500: "#d84aec",
    600: "#bf2bd0",
    700: "#a024ac",
    800: "#84218b",
    900: "#6d2271",
    950: "#470d4a",
  },
} as const

// ============================================
// Radius Tokens (Layer 1)
// ============================================

export const radius = {
  none: "0rem",
  1: "0.0625rem",
  2: "0.125rem",
  4: "0.25rem",
  8: "0.5rem",
  12: "0.75rem",
  16: "1rem",
  20: "1.25rem",
  24: "1.5rem",
  32: "2rem",
  40: "2.5rem",
  80: "5rem",
  full: "62.4375rem",
} as const

// ============================================
// Sizing Tokens (Layer 1)
// ============================================

export const sizing = {
  none: "0rem",
  xxs: "0.5rem",
  xs: "1rem",
  s: "1.5rem",
  m: "2rem",
  l: "2.5rem",
  xl: "3rem",
  xxl: "5rem",
  xxxl: "10rem",
} as const

// Numeric sizing steps — the sizing counterpart of the `spacing` scale, and
// the primitives the density-scaled --size-* tokens resolve to (spacing.css).
// Exported alongside `sizing` (the t-shirt scale) for cross-platform parity;
// the two are separate scales, not aliases of one another.
export const sizingSteps = {
  12: "0.75rem",
  16: "1rem",
  20: "1.25rem",
  24: "1.5rem",
  32: "2rem",
  40: "2.5rem",
  48: "3rem",
  56: "3.5rem",
  64: "4rem",
  80: "5rem",
  96: "6rem",
  120: "7.5rem",
  160: "10rem",
  240: "15rem",
} as const

// ============================================
// Spacing Tokens (Layer 1)
// ============================================

export const spacing = {
  0: "0rem",
  2: "0.125rem",
  4: "0.25rem",
  8: "0.5rem",
  12: "0.75rem",
  16: "1rem",
  20: "1.25rem",
  24: "1.5rem",
  32: "2rem",
  40: "2.5rem",
  48: "3rem",
  56: "3.5rem",
  64: "4rem",
  72: "4.5rem",
  80: "5rem",
  88: "5.5rem",
  96: "6rem",
  104: "6.5rem",
  112: "7rem",
  120: "7.5rem",
  144: "9rem",
  160: "10rem",
  240: "15rem",
  320: "20rem",
} as const

// ============================================
// Viewport Tokens (Layer 1)
// ============================================

export const viewports = {
  xxs: "20rem",
  xs: "25.875rem",
  s: "30rem",
  m: "46.75rem",
  l: "64rem",
  xl: "80rem",
  "2xl": "90rem",
  "3xl": "120rem",
  "4xl": "161.25rem",
} as const

// ============================================
// Typeset — Fluid Type Scale
// ============================================
// The 10-step scale that replaced the static font-size primitives. Each step
// has three anchor values; on the web they are interpolated by the two-segment
// clamp()s in typeset.css, on other platforms by resolveTypesetSize() below.
//
//   small  = 14px x 1.2^step   at 480px viewport (--viewports-screen-s)
//   large  = 18px x 1.25^step  at 1024px viewport (--viewports-screen-l)
//   medium = small + 0.44 x (large - small) at 748px (--viewports-screen-m)
//
// Keys mirror the CSS token suffixes, so the token name for any step is
// `--font-size-step-${step}` (likewise --line-height-step-*,
// --letter-spacing-step-*).

/** Viewport anchors the typeset interpolates between, in CSS px. */
export const typesetAnchors = {
  small: 480,
  medium: 748,
  large: 1024,
} as const

export type TypesetViewport = keyof typeof typesetAnchors

/** Per-step anchor sizes in CSS px. */
export const typeset = {
  "6": { small: 41.81, medium: 53.62, large: 68.66 },
  "5": { small: 34.84, medium: 43.68, large: 54.93 },
  "4": { small: 29.03, medium: 35.59, large: 43.95 },
  "3": { small: 24.19, medium: 29.02, large: 35.16 },
  "2": { small: 20.16, medium: 23.66, large: 28.13 },
  "1": { small: 16.8, medium: 19.31, large: 22.5 },
  "0": { small: 14, medium: 15.76, large: 18 },
  neg1: { small: 11.67, medium: 12.87, large: 14.4 },
  neg2: { small: 9.72, medium: 10.51, large: 11.52 },
  neg3: { small: 8.1, medium: 8.59, large: 9.22 },
} as const satisfies Record<string, Record<TypesetViewport, number>>

export type TypesetStep = keyof typeof typeset

/**
 * The app typeset (`data-typeset="app"`): pinned, whole-pixel sizes for app
 * screens, with line heights on a 4px grid and tracking per size. Sizes and
 * line heights are CSS px at a 16px root; tracking is in em.
 */
export const appTypeset = {
  "6": { size: 40, lineHeight: 48, letterSpacing: -0.022 },
  "5": { size: 32, lineHeight: 40, letterSpacing: -0.022 },
  "4": { size: 28, lineHeight: 36, letterSpacing: -0.021 },
  "3": { size: 24, lineHeight: 32, letterSpacing: -0.019 },
  "2": { size: 20, lineHeight: 28, letterSpacing: -0.017 },
  "1": { size: 16, lineHeight: 24, letterSpacing: -0.011 },
  "0": { size: 14, lineHeight: 20, letterSpacing: 0 },
  neg1: { size: 13, lineHeight: 20, letterSpacing: 0 },
  neg2: { size: 12, lineHeight: 16, letterSpacing: 0 },
  neg3: { size: 11, lineHeight: 16, letterSpacing: 0.005 },
} as const satisfies Record<TypesetStep, { size: number; lineHeight: number; letterSpacing: number }>

/** Every step, largest first — handy for iterating a scale showcase. */
export const typesetSteps = [
  "6",
  "5",
  "4",
  "3",
  "2",
  "1",
  "0",
  "neg1",
  "neg2",
  "neg3",
] as const satisfies readonly TypesetStep[]

/**
 * Unitless line height per step. Body copy stays generous; headings tighten
 * as they grow. Viewport-independent — the same value at every anchor.
 */
export const lineHeightSteps = {
  "6": 1.2,
  "5": 1.2,
  "4": 1.2,
  "3": 1.2,
  "2": 1.375,
  "1": 1.375,
  "0": 1.5,
  neg1: 1.5,
  neg2: 1.5,
  neg3: 1.5,
} as const satisfies Record<TypesetStep, number>

/**
 * Letter spacing per step, expressed as an **em multiplier** (the CSS tokens
 * use `em` so tracking scales with the fluid size). Multiply by the resolved
 * font size to get an absolute value:
 *
 *   const px = resolveTypesetSize("5", width) * letterSpacingSteps["5"]
 *
 * Progressive negative tracking above step-1 gives display text the tight
 * optical fit a dedicated "Tight" cut would, without a second font payload.
 */
export const letterSpacingSteps = {
  "6": -0.03,
  "5": -0.025,
  "4": -0.02,
  "3": -0.015,
  "2": -0.01,
  "1": 0,
  "0": 0,
  neg1: 0,
  neg2: 0,
  neg3: 0,
} as const satisfies Record<TypesetStep, number>

/**
 * Resolve a typeset step to a px size for a given viewport width, using the
 * same two-segment linear interpolation as the CSS clamp()s in typeset.css:
 *
 *   <= 480px            pinned to the small anchor
 *   480px .. 748px      small -> medium
 *   748px .. 1024px     medium -> large
 *   >= 1024px           pinned to the large anchor
 *
 * Lets @eluan/native (and any other non-CSS consumer) match web rendering.
 */
export function resolveTypesetSize(
  step: TypesetStep,
  viewportWidthPx: number
): number {
  const { small, medium, large } = typeset[step]
  const { small: vS, medium: vM, large: vL } = typesetAnchors

  if (viewportWidthPx <= vS) return small
  if (viewportWidthPx >= vL) return large
  if (viewportWidthPx <= vM) {
    return small + ((medium - small) * (viewportWidthPx - vS)) / (vM - vS)
  }
  return medium + ((large - medium) * (viewportWidthPx - vM)) / (vL - vM)
}

// ============================================
// Typography Tokens
// ============================================

/**
 * @deprecated Static font sizes were replaced by the fluid typeset. Use
 * `typeset` (with `resolveTypesetSize`) instead — its steps are what the
 * `--font-size-step-*` CSS tokens and the density-scaled `--font-size-*`
 * aliases resolve to. Kept only so existing consumers keep compiling.
 */
export const fontSizes = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  "2xl": 24,
  "3xl": 30,
  "4xl": 36,
  "5xl": 48,
  "6xl": 60,
  "7xl": 72,
  "8xl": 96,
  "9xl": 128,
} as const

export const fontWeights = {
  thin: "100",
  extralight: "200",
  light: "300",
  normal: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
  extrabold: "800",
  black: "900",
} as const

export const lineHeights = {
  none: 1,
  tight: 1.25,
  snug: 1.375,
  normal: 1.5,
  relaxed: 1.625,
  loose: 2,
} as const

export const letterSpacing = {
  tighter: -0.8,
  tight: -0.4,
  normal: 0,
  wide: 0.4,
  wider: 0.8,
  widest: 1.6,
} as const

export const fontFamilies = {
  heading: "var(--font-heading)",
  body: "var(--font-body)",
  mono: "var(--font-mono)",
} as const

// ============================================
// Theme → Font Mapping (Google Fonts via @fontsource)
// ============================================

export const themeFonts: Record<
  Theme,
  { heading: string; body: string }
> = {
  "eluan": {
    heading: "Inter",
    body: "Inter",
  },
}

// ============================================
// Theme → Neutral Ramp Mapping
// ============================================
// Which raw palette each theme aliases to --color-neutral-* (see themes.css).
// Cross-platform consumers and sync tooling (e.g. Figma variables) can use
// this to resolve mode backgrounds/foregrounds per theme.

export const themeNeutrals: Record<Theme, ColorPalette> = {
  "eluan": "concrete",
}

// ============================================
// Dynamic Font Loader
// ============================================
// Loads theme-specific font CSS on demand via <link> injection.
// The consumer's bundler must resolve @eluan/tokens/fonts/* CSS.
//
// Usage (React example):
//   useEffect(() => { loadThemeFonts(theme) }, [theme])
//
// Usage (vanilla):
//   loadThemeFonts('eluan')

const _loadedFonts = new Set<Theme>()

/**
 * Dynamically load the font CSS for a given theme.
 * Fonts are loaded once and cached — switching back to a previously
 * loaded theme is instant.
 *
 * Importing is handled via dynamic import() so the consumer's bundler
 * (Vite, webpack, etc.) can code-split each theme's fonts into a
 * separate chunk.
 */
export async function loadThemeFonts(theme: Theme): Promise<void> {
  if (_loadedFonts.has(theme)) return

  switch (theme) {
    case "eluan":
      await import("@fontsource-variable/inter/opsz.css")
      break
  }

  _loadedFonts.add(theme)
}

// ============================================
// Shadow Tokens
// ============================================

export const shadows = {
  sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
  default: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
  md: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
  lg: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
  xl: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
  "2xl": "0 25px 50px -12px rgb(0 0 0 / 0.25)",
  inner: "inset 0 2px 4px 0 rgb(0 0 0 / 0.05)",
  none: "0 0 #0000",
} as const

// ============================================
// Motion Tokens
// ============================================
// Mirrors motion.css. On the web, components read the CSS variables
// (--duration-*, --ease-*, --motion-*), so reduced motion applies; these are
// for other platforms and for JS that has to agree with the CSS.

/** Durations in ms (`--duration-*`). Leaving is faster than arriving. */
export const durations = {
  /** press down, small things leaving */
  xs: 100,
  /** hover and colour, press release, tooltips, ticks */
  sm: 150,
  /** menus, popovers, selects, thumbs and segments */
  md: 200,
  /** dialogs, accordions, list entrances */
  lg: 280,
  /** sheets and drawers only */
  xl: 420,

  // Deprecated: the pre-0.7 Material scale, still re-exported by
  // @eluan/native. Nothing in Eluan reads them. Use xs-xl.
  /** @deprecated Use `durations.xs` (100). */
  fastest: 50,
  /** @deprecated Use `durations.xs`. */
  faster: 100,
  /** @deprecated Use `durations.sm`. */
  fast: 150,
  /** @deprecated Use `durations.md`. */
  normal: 200,
  /** @deprecated Use `durations.lg` (280). */
  slow: 300,
  /** @deprecated Use `durations.xl` (420). */
  slower: 400,
  /** @deprecated Use `durations.xl` (420). */
  slowest: 500,
} as const

/** Curves (`--ease-*`). Nothing eases in; spinners and progress are linear. */
export const easings = {
  /** entering, leaving, pressing */
  out: "cubic-bezier(0.23, 1, 0.32, 1)",
  /** moving while on screen */
  inOut: "cubic-bezier(0.77, 0, 0.175, 1)",
  /** sheets and drawers */
  sheet: "cubic-bezier(0.32, 0.72, 0, 1)",
  /** colour changes */
  state: "ease",
  /**
   * a pill or thumb landing in its well: a damped spring (ratio 0.6, ~9%
   * overshoot, one rebound). This is the `cubic-bezier` fallback; the CSS
   * variable upgrades to `easings.bubbleSpring` where `linear()` is supported.
   */
  bubble: "cubic-bezier(0.34, 1.4, 0.64, 1)",
  /** the `linear()` spring `--ease-bubble` uses where supported */
  bubbleSpring:
    "linear(0, 0.008 1.6%, 0.031 3.2%, 0.07 5.1%, 0.127 7%, 0.249 10.5%, 0.526 17.5%, 0.641 20.6%, 0.747 23.7%, 0.836 26.7%, 0.908 29.5%, 0.966 32.4%, 1.013 35.3%, 1.049 38.3%, 1.072 41%, 1.086 44%, 1.094 50.4%, 1.082 56.1%, 1.029 70.8%, 1.007 79%, 0.994 88.5%, 1)",
  /** spinners and progress */
  linear: "linear",

  // Deprecated: the pre-0.7 Material curves, still re-exported by
  // @eluan/native. Nothing in Eluan reads them.
  /** @deprecated Nothing eases in. Use `easings.out`. */
  easeIn: "cubic-bezier(0.4, 0, 1, 1)",
  /** @deprecated Use `easings.out`. */
  easeOut: "cubic-bezier(0, 0, 0.2, 1)",
  /** @deprecated Use `easings.inOut`. */
  easeInOut: "cubic-bezier(0.4, 0, 0.2, 1)",
} as const

/** Motion amounts (`--motion-*`). Distances in px, times in ms. */
export const motion = {
  /** how far a raised control gives when pressed */
  pressScale: 0.97,
  /** the size a floating surface starts from */
  popScale: 0.96,
  /** how far a floating surface travels from its trigger */
  shift: 4,
  /** gap between rows entering in sequence; six rows at most */
  stagger: 40,
  /** how far a staggered row rises as it enters */
  staggerTravel: 8,
  /** the size a swapped icon or label leaves at and arrives from */
  swapScale: 0.9,
  /** blur that hides the crossing in a swap */
  swapBlur: 2,
  /** one turn of a spinner; doubles under reduced motion */
  spinDuration: 800,
  /** one breath of a skeleton pulse */
  pulseDuration: 1600,
  /** one blink of a text caret */
  blinkDuration: 1000,
  /** a pill's leading edge leaving for the new segment (`durations.md`) */
  bubbleLeadDuration: 200,
  /** its trailing edge following, and a switch thumb landing (`durations.xl`) */
  bubbleTrailDuration: 420,
  /** how far a switch thumb stretches towards its far side while pressed */
  bubbleStretch: 4,
  /** the size a checkbox tick or radio dot springs up from */
  bubbleMarkScale: 0.5,
} as const

/**
 * Motion preference axis (`data-motion`). `"system"` writes no attribute, so
 * the OS `prefers-reduced-motion` setting decides; `"reduced"` keeps fades and
 * removes movement; `"none"` removes all motion but keeps loops turning.
 */
export const motionPreferences = ["system", "reduced", "none"] as const
export type MotionPreference = (typeof motionPreferences)[number]

// ============================================
// Z-Index Tokens
// ============================================

export const zIndices = {
  hide: -1,
  base: 0,
  docked: 10,
  dropdown: 1000,
  sticky: 1100,
  banner: 1200,
  overlay: 1300,
  modal: 1400,
  popover: 1500,
  skipLink: 1600,
  toast: 1700,
  tooltip: 1800,
} as const

// ============================================
// Breakpoints (maps to viewport tokens)
// ============================================

export const breakpoints = {
  xxs: 320,
  xs: 414,
  s: 480,
  m: 748,
  l: 1024,
  xl: 1280,
  "2xl": 1440,
  "3xl": 1920,
  "4xl": 2580,
} as const

// ============================================
// Types
// ============================================

export type PrimitiveColor = typeof primitiveColors
export type RadiusToken = keyof typeof radius
export type SizingToken = keyof typeof sizing
export type SizingStepToken = keyof typeof sizingSteps
export type SpacingToken = keyof typeof spacing
export type ViewportToken = keyof typeof viewports
/** @deprecated Use `TypesetStep` — see the `fontSizes` deprecation note. */
export type FontSizeToken = keyof typeof fontSizes
export type FontWeightToken = keyof typeof fontWeights
export type ShadowToken = keyof typeof shadows
export type BreakpointToken = keyof typeof breakpoints
