export { generateTheme, computeInputHash } from './generate.js';
export { validateAccents, validateNeutral, normalizeHex, classifyAccent } from './input/validate.js';
export { hexToOklch, oklchToHex, gamutMap } from './color/convert.js';
export { DEFAULT_CURVE, NEUTRAL_CURVE, ANCHOR_LIGHTNESS_RANGE, anchorCurve, validateCurve } from './color/curves.js';
export { generateScale } from './color/scale.js';
export {
  buildDarkPrimitives,
  liftScale,
  pinAccentSteps,
  ACCENT_PINNED_STEPS,
  DEFAULT_DARK_LIFT,
  MAX_DARK_LIFT,
  DARK_LIFT_WEIGHTS,
} from './color/darkLift.js';
export { buildDimPrimitives, toneDownScale, DEFAULT_DIM_CHROMA, MIN_DIM_CHROMA } from './color/dim.js';
export {
  generateSystemScales,
  statusHues,
  DEFAULT_SYSTEM_HUES,
  MIN_STATUS_CHROMA,
  MIN_ERROR_WARNING_GAP,
  STATUS_COLLISION_GAP,
  STATUS_MAX_NUDGE,
} from './color/systemHues.js';
export {
  generateNeutralScale,
  generateTintedNeutralScale,
  MAX_NEUTRAL_CHROMA,
  DEFAULT_NEUTRAL_TINT_RATIO,
} from './color/neutral.js';
export { buildSemanticMap, contrastGrounds, dimRef, modeRef, withDimRefs, focusRefs, FOCUS_GROUNDS } from './tokens/semanticMap.js';
export { buildPrimitives, autoSecondaryAccent } from './tokens/primitives.js';
export { solveInteractiveAccent, FOCUS_MIN_CONTRAST, type FocusSolution } from './tokens/focus.js';
export { checkContrast, autoCorrect, DEFAULT_MIN_CONTRAST, MAX_CONTRAST } from './tokens/contrast.js';
export { parseRef, resolveRef, parseBlend, blendRef, isBlendRef } from './tokens/refs.js';
export {
  compilePrimitivesJSON,
  compileSemanticJSON,
  compilePrimitivesCSS,
  compileModeCSS,
  compileThemeCSS,
  compileCreateThemeTokens,
  compileCustomThemeCSS,
  compileNeutralRamp,
  compileResolvedTokens,
  emittedTokens,
} from './compile/css.js';
export { generateSmokeHTML } from './preview/smoke.js';

export type {
  Oklch,
  ScaleStep,
  ScaleEntry,
  Scale,
  ScaleName,
  SystemHueName,
  PrimitiveTokens,
  StepRef,
  MixRef,
  BlendRef,
  HexRef,
  TokenRef,
  SemanticRole,
  Mode,
  SemanticEntry,
  SemanticMap,
  GeneratorConfig,
  AccentClassification,
  ValidatedAccent,
  ContrastCorrection,
  GeneratorResult,
  GeneratedCustomTheme,
} from './types.js';
