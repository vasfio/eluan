import type { Scale, ScaleStep } from '../types.js';
import { generateScale } from './scale.js';

/**
 * Share of the first accent's chroma the greys keep when
 * `GeneratorConfig.neutralTintRatio` is left out.
 */
export const DEFAULT_NEUTRAL_TINT_RATIO = 0.04;

/** Cap on the grey ramp's chroma when it is derived from an accent and a ratio. */
const ABSOLUTE_CHROMA_CEILING = 0.02;

/**
 * Peak chroma of the grey ramp at `neutralTint` 1: the strongest tint that
 * still reads as a neutral. A warm "concrete" grey sits near 0.8 of it.
 */
export const MAX_NEUTRAL_CHROMA = 0.06;

/** The grey ramp tinted by a share of the accent's chroma, capped low. */
export function generateNeutralScale(
  accentHue: number,
  accentPeakChroma: number,
  tintRatio: number,
  curve: ScaleStep[]
): Scale {
  const rawChroma = accentPeakChroma * tintRatio;
  const clampedChroma = Math.min(rawChroma, ABSOLUTE_CHROMA_CEILING);

  return generateScale(accentHue, clampedChroma, curve);
}

export type NeutralSource = {
  /** Hue the greys lean toward. */
  hue: number;
  /** Chroma of the colour the hue came from. */
  chroma: number;
};

/**
 * The grey ramp for an explicit choice of tint.
 *
 * `strength` runs 0 (pure grey) to 1 (`MAX_NEUTRAL_CHROMA`). Left out, the
 * ramp takes the source colour's own chroma, held under the maximum, so a
 * grey passed in as the neutral comes back as tinted as it went in.
 */
export function generateTintedNeutralScale(
  source: NeutralSource,
  strength: number | undefined,
  curve: ScaleStep[]
): Scale {
  const peakChroma =
    strength === undefined
      ? Math.min(source.chroma, MAX_NEUTRAL_CHROMA)
      : strength * MAX_NEUTRAL_CHROMA;

  return generateScale(source.hue, peakChroma, curve);
}
