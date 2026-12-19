export type Oklch = { mode: 'oklch'; l: number; c: number; h: number };

export const SCALE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type ScaleStepValue = (typeof SCALE_STEPS)[number];

export type ScaleStep = {
  step: ScaleStepValue;
  lightness: number;
  chromaRatio: number;
  hueShift: number;
};

export type ScaleEntry = { oklch: Oklch; hex: string };
export type Scale = Record<ScaleStepValue, ScaleEntry>;

export type ScaleName =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'neutral'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

export type SystemHueName = 'error' | 'warning' | 'success' | 'info';

export type PrimitiveTokens = Partial<Record<ScaleName, Scale>>;

/** One step of a ramp, e.g. `neutral.200`. */
export type StepRef = `${ScaleName}.${ScaleStepValue}`;

/**
 * Two steps of one ramp mixed in OKLCH: `neutral.600/700@80` is 80% of step
 * 600 and 20% of step 700, what `color-mix(in oklab, A 80%, B)` gives in CSS.
 * The base theme uses a few such in-between greys (dim's surfaces, dark's
 * hairlines), and a generated theme has to resolve them to check contrast.
 */
export type MixRef = `${ScaleName}.${number}/${number}@${number}`;

/**
 * Several refs mixed in OKLAB by weight (percent, summing to 100):
 * `primary.500*55+neutral.800*45` is what
 * `color-mix(in oklab, var(--accent), var(--ink) 45%)` gives. The base theme
 * builds its accent-tinted button colours this way (the accent laid over a
 * grey, or taken toward the ink), and a nested `color-mix()` flattens to one
 * blend. A term may be any other ref: a step, a two-step mix, white or black.
 */
export type BlendRef = `${string}*${number}+${string}*${number}`;

/**
 * A fixed colour, as a hex, for a token the base theme takes from its own
 * palette rather than the theme's ramps (the destructive button's red).
 * Only modelled, for contrast checks.
 */
export type HexRef = `#${string}`;

export type TokenRef = StepRef | MixRef | BlendRef | HexRef | 'white' | 'black';

export type SemanticRole = 'bg' | 'fg' | 'border' | 'overlay' | 'decorative';

export type Mode = 'light' | 'dim' | 'dark';

export type SemanticEntry = {
  light: TokenRef;
  dark: TokenRef;
  /**
   * Dim-mode ref. When omitted, dim uses the light ref one step deeper on its
   * ramp (950 stays put), so dim reads as light mode toned down.
   */
  dim?: TokenRef;
  /**
   * The base `eluan` theme already derives this token from the grey ramp (or
   * from another token), so a generated theme does not restate it: it emits
   * the ramp and the token follows. It is emitted only when a contrast
   * correction moved it, and then in every mode.
   */
  inherit?: boolean;
  /**
   * The ground token(s) this fg/border must clear `minContrast` on. With
   * several, the hardest of them decides, for text that sits on more than one
   * surface (page and panel, say).
   */
  contrastAgainst?: string | string[];
  minContrast?: number;
  /**
   * Honor `minContrast` as-is even when it is below the config-wide minimum.
   * For entries that deliberately target a lower WCAG tier (e.g. the 3:1
   * UI tier for the focus ring) and must not be raised by a stricter
   * `GeneratorConfig.minContrast`.
   */
  allowBelowDefault?: boolean;
  /**
   * The base theme derives this token from the named one (the focus colour
   * from `interactive-accent`). The contrast pass doesn't move it: a failure
   * is fixed by moving the token it follows (see `solveInteractiveAccent`).
   */
  follows?: string;
  role: SemanticRole;
};

export type SemanticMap = Record<string, SemanticEntry>;

export type GeneratorConfig = {
  accents: string[];
  themeName: string;
  /**
   * Contrast floor for every checked fg/border pairing (4.5 = WCAG AA,
   * 7 = AAA). Per-entry `minContrast` values can raise the floor for a token
   * but never lower it, unless the entry sets `allowBelowDefault`. The text
   * on the primary action is one such entry: it stays white down to 3:1,
   * which is the look, and turns to ink below that. Between 1 and 21.
   * Default 4.5.
   */
  minContrast?: number;
  /**
   * Share of the first accent's chroma the greys keep, capped low. Used only
   * when neither `neutral` nor `neutralTint` is set. Default 0.04.
   */
  neutralTintRatio?: number;
  /**
   * The colour the greys are tinted toward, as a hex, when it should not be
   * the first accent: a warm concrete grey under an orange accent, say.
   * `'none'` gives pure grey. On its own it also sets the strength: the greys
   * keep this colour's chroma, up to the maximum `neutralTint` allows.
   */
  neutral?: string;
  /**
   * How strongly the greys are tinted, 0 (pure grey) to 1 (the strongest tint
   * that still reads as a neutral). The hue comes from `neutral`, or from the
   * first accent without it. Overrides `neutralTintRatio`.
   */
  neutralTint?: number;
  /**
   * One lightness and chroma curve for every ramp, replacing the defaults.
   * Without it each accent ramp is anchored so its step 500 is the colour as
   * picked, and the greys follow the look's own curve (`NEUTRAL_CURVE`).
   */
  curve?: ScaleStep[];
  systemHues?: Partial<Record<SystemHueName, number>>;
  /**
   * OKLCH lightness added to the colour ramps dark mode uses, so accents and
   * status colours read as vivid on a dark ground as they do on a light one.
   * Full on the mid steps, tapering to 0 at 50 and 950; neutral is never
   * lifted. 0 turns it off. Default 0.08, maximum 0.2.
   */
  darkLift?: number;
  /**
   * Chroma multiplier for the colour ramps dim mode uses, so accents and
   * status colours sit back on the softer ground. 1 turns it off. Default 0.8,
   * minimum 0.5.
   */
  dimChroma?: number;
};

export type AccentClassification = 'normal' | 'low-chroma' | 'extreme-lightness';

export type ValidatedAccent = {
  hex: string;
  oklch: Oklch;
  classification: AccentClassification;
};

export type ContrastCorrection = {
  token: string;
  mode: Mode;
  originalRef: TokenRef;
  correctedRef: TokenRef;
  originalContrast: number;
  correctedContrast: number;
  kind: 'step-shift' | 'hard-fallback';
};

export type GeneratorResult = {
  primitives: PrimitiveTokens;
  /** The primitives dark mode resolves against: `primitives` with the colour ramps lifted by `darkLift`. */
  primitivesDark: PrimitiveTokens;
  /** The primitives dim mode resolves against: `primitives` with the colour ramps toned down by `dimChroma`. */
  primitivesDim: PrimitiveTokens;
  semanticMap: SemanticMap;
  corrections: ContrastCorrection[];
  css: {
    primitives: string;
    lightMode: string;
    dimMode: string;
    darkMode: string;
    /**
     * Every mode as one stylesheet scoped to `[data-theme="<name>"][data-mode]`,
     * for pages without EluanProvider. Apply it at the root element: nested,
     * only the ramp-built greys follow it (see README).
     */
    theme: string;
  };
  /** Light-mode token map for `createTheme({ tokens })`. Kept for compatibility; prefer `createThemeOptions`. */
  createThemeTokens: Record<string, string>;
  /** Light, dim and dark token maps for `createTheme({ name, ...createThemeOptions })` from @eluan/core. */
  createThemeOptions: {
    tokens: Record<string, string>;
    modes: { dim: Record<string, string>; dark: Record<string, string> };
  };
  /**
   * A ready custom theme, the same shape `createTheme()` returns: pass it to
   * `<EluanProvider customThemes={[customTheme]} />`. Covers light, dim and dark mode.
   */
  customTheme: GeneratedCustomTheme;
  report: string;
};

/** Structurally identical to @eluan/core's `CustomTheme`. */
export type GeneratedCustomTheme = {
  name: string;
  extends: 'eluan';
  css: string;
};
