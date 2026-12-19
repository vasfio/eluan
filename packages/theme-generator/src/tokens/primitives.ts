import type {
  GeneratorConfig,
  PrimitiveTokens,
  ScaleStep,
  ValidatedAccent,
} from '../types.js';
import { ANCHOR_LIGHTNESS_RANGE, DEFAULT_CURVE, NEUTRAL_CURVE, anchorCurve, validateCurve } from '../color/curves.js';
import { generateScale } from '../color/scale.js';
import { DEFAULT_SYSTEM_HUES, generateSystemScales, hueDelta } from '../color/systemHues.js';
import { oklchToHex } from '../color/convert.js';
import { DEFAULT_NEUTRAL_TINT_RATIO, generateNeutralScale, generateTintedNeutralScale } from '../color/neutral.js';
import { validateNeutral } from '../input/validate.js';

export function buildPrimitives(
  accents: ValidatedAccent[],
  config: GeneratorConfig
): PrimitiveTokens {
  const curve: ScaleStep[] = config.curve ?? DEFAULT_CURVE;
  validateCurve(curve);

  const tokens: PrimitiveTokens = {};
  const primary = accents[0];
  const isLowChroma = primary.classification === 'low-chroma';

  // A custom curve is taken as given. Otherwise each accent sits at its own
  // step 500, and the greys follow the look's curve.
  const accentScale = (accent: ValidatedAccent) =>
    config.curve ? generateScale(accent.oklch.h, accent.oklch.c, curve) : generateAccentScale(accent, curve);

  tokens.primary = accentScale(primary);
  // The second accent is the focus colour (--interactive-accent). Without one,
  // the theme derives it from the first (autoSecondaryAccent).
  tokens.secondary = accentScale(accents.length >= 2 ? accents[1] : autoSecondaryAccent(primary));
  if (accents.length >= 3) tokens.tertiary = accentScale(accents[2]);

  tokens.neutral = buildNeutral(primary, config, config.curve ?? NEUTRAL_CURVE);

  const systemScales = generateSystemScales(
    primary.oklch.c,
    isLowChroma,
    curve,
    config.systemHues,
    primary.oklch.h
  );

  tokens.error = systemScales.error;
  tokens.warning = systemScales.warning;
  tokens.success = systemScales.success;
  tokens.info = systemScales.info;

  return tokens;
}

/**
 * An accent's ramp with the accent itself at step 500: the curve is anchored
 * to its lightness, and where that lightness is inside the anchor range the
 * step is the picked colour to the digit, not a round trip of it.
 */
function generateAccentScale(accent: ValidatedAccent, curve: ScaleStep[]) {
  const scale = generateScale(accent.oklch.h, accent.oklch.c, anchorCurve(curve, accent.oklch.l));
  const { min, max } = ANCHOR_LIGHTNESS_RANGE;
  if (accent.oklch.l >= min && accent.oklch.l <= max) {
    scale[500] = { oklch: accent.oklch, hex: accent.hex };
  }
  return scale;
}

/**
 * The grey ramp. With neither `neutral` nor `neutralTint` set it is the
 * first accent's hue at `neutralTintRatio` of its chroma, as it always was.
 * `neutral` picks the hue from another colour (or none), and `neutralTint`
 * sets how strong the tint is on a 0 to 1 range.
 */
function buildNeutral(
  primary: ValidatedAccent,
  config: GeneratorConfig,
  curve: ScaleStep[]
) {
  const { neutral, neutralTint } = config;

  if (neutralTint !== undefined && (!Number.isFinite(neutralTint) || neutralTint < 0 || neutralTint > 1)) {
    throw new Error(`neutralTint must be between 0 and 1, got ${neutralTint}.`);
  }

  if (neutral === undefined && neutralTint === undefined) {
    return generateNeutralScale(primary.oklch.h, primary.oklch.c, config.neutralTintRatio ?? DEFAULT_NEUTRAL_TINT_RATIO, curve);
  }

  if (neutral === 'none') {
    return generateTintedNeutralScale({ hue: 0, chroma: 0 }, 0, curve);
  }

  if (neutral === undefined) {
    return generateTintedNeutralScale({ hue: primary.oklch.h, chroma: primary.oklch.c }, neutralTint, curve);
  }

  const source = validateNeutral(neutral);
  return generateTintedNeutralScale({ hue: source.h, chroma: source.c }, neutralTint, curve);
}

/** How far from the error hue a derived second accent keeps, in degrees. */
const AUTO_SECONDARY_ERROR_GAP = 30;

/**
 * The second accent a theme gets when it names none: the first accent's
 * complement (180 degrees round the OKLCH wheel), stepped out of the error
 * red's way, at a focus-ring weight (lightness 0.6, a moderate chroma). A grey
 * accent has no complement, so it gets a quiet blue (hue 235). The focus ring
 * is built from it, so it is clearly a different colour from the accent and
 * from an error.
 */
export function autoSecondaryAccent(primary: ValidatedAccent): ValidatedAccent {
  const grey = primary.oklch.c < 0.04;
  let h = grey ? 235 : (primary.oklch.h + 180) % 360;
  if (Math.abs(hueDelta(h, DEFAULT_SYSTEM_HUES.error)) < AUTO_SECONDARY_ERROR_GAP) {
    h = (DEFAULT_SYSTEM_HUES.error + 40) % 360;
  }
  const c = grey ? 0.11 : Math.min(Math.max(primary.oklch.c * 0.55, 0.07), 0.13);
  const oklch = { mode: 'oklch' as const, l: 0.6, c, h };
  return { hex: oklchToHex(oklch), oklch, classification: 'normal' };
}
