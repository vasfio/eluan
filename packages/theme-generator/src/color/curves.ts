import type { ScaleStep } from '../types.js';

export const DEFAULT_CURVE: ScaleStep[] = [
  { step: 50,  lightness: 0.97, chromaRatio: 0.10, hueShift: 0 },
  { step: 100, lightness: 0.93, chromaRatio: 0.18, hueShift: 0 },
  { step: 200, lightness: 0.87, chromaRatio: 0.35, hueShift: 0 },
  { step: 300, lightness: 0.78, chromaRatio: 0.60, hueShift: 0 },
  { step: 400, lightness: 0.68, chromaRatio: 0.85, hueShift: 0 },
  { step: 500, lightness: 0.58, chromaRatio: 1.00, hueShift: 0 },
  { step: 600, lightness: 0.50, chromaRatio: 0.95, hueShift: 0 },
  { step: 700, lightness: 0.42, chromaRatio: 0.80, hueShift: 0 },
  { step: 800, lightness: 0.35, chromaRatio: 0.60, hueShift: 0 },
  { step: 900, lightness: 0.27, chromaRatio: 0.40, hueShift: 0 },
  { step: 950, lightness: 0.18, chromaRatio: 0.25, hueShift: 0 },
];

/**
 * The grey ramp's curve: the lightness and chroma shape of Eluan's concrete
 * greys, which the look's surfaces are tuned to. Paper at 50, the hairline at
 * 100, a field border at 200, muted text between 600 and 700, ink at 800 and
 * the dark ground at 950. Chroma peaks at 500, so a tint shows in the mid
 * greys and fades toward white and black.
 */
export const NEUTRAL_CURVE: ScaleStep[] = [
  { step: 50,  lightness: 0.987, chromaRatio: 0.06, hueShift: 0 },
  { step: 100, lightness: 0.952, chromaRatio: 0.14, hueShift: 0 },
  { step: 200, lightness: 0.883, chromaRatio: 0.34, hueShift: 0 },
  { step: 300, lightness: 0.811, chromaRatio: 0.54, hueShift: 0 },
  { step: 400, lightness: 0.738, chromaRatio: 0.78, hueShift: 0 },
  { step: 500, lightness: 0.664, chromaRatio: 1.00, hueShift: 0 },
  { step: 600, lightness: 0.574, chromaRatio: 0.95, hueShift: 0 },
  { step: 700, lightness: 0.477, chromaRatio: 0.77, hueShift: 0 },
  { step: 800, lightness: 0.374, chromaRatio: 0.58, hueShift: 0 },
  { step: 900, lightness: 0.298, chromaRatio: 0.43, hueShift: 0 },
  { step: 950, lightness: 0.226, chromaRatio: 0.31, hueShift: 0 },
];

/** The range an accent's lightness can anchor step 500 to and still leave a usable ramp either side. */
export const ANCHOR_LIGHTNESS_RANGE = { min: 0.45, max: 0.9 } as const;

/**
 * `curve` with step 500 moved to `lightness`, the lighter steps spread between
 * it and the top of the curve and the darker ones between it and the bottom,
 * in the proportions they had. A ramp built on it has the accent itself at
 * 500 instead of a colour near it. `lightness` is held inside
 * `ANCHOR_LIGHTNESS_RANGE`, so a very light or very dark accent still gets
 * tints above and shades below.
 */
export function anchorCurve(curve: ScaleStep[], lightness: number): ScaleStep[] {
  const middle = curve.find((s) => s.step === 500);
  if (!middle) return curve;
  const top = curve[0].lightness;
  const bottom = curve[curve.length - 1].lightness;
  const target = Math.min(Math.max(lightness, ANCHOR_LIGHTNESS_RANGE.min), ANCHOR_LIGHTNESS_RANGE.max);
  const upper = (top - target) / (top - middle.lightness);
  const lower = (target - bottom) / (middle.lightness - bottom);
  return curve.map((s) => ({
    ...s,
    lightness:
      s.lightness >= middle.lightness
        ? top - (top - s.lightness) * upper
        : bottom + (s.lightness - bottom) * lower,
  }));
}

export function validateCurve(curve: ScaleStep[]): void {
  if (curve.length !== 11) {
    throw new Error(`Curve must have exactly 11 steps, got ${curve.length}.`);
  }

  for (let i = 1; i < curve.length; i++) {
    if (curve[i].lightness >= curve[i - 1].lightness) {
      throw new Error(
        `Lightness must be strictly monotonically decreasing. ` +
        `Step ${curve[i].step} (L=${curve[i].lightness}) >= step ${curve[i - 1].step} (L=${curve[i - 1].lightness}).`
      );
    }
  }

  for (const step of curve) {
    if (step.chromaRatio < 0 || step.chromaRatio > 1) {
      throw new Error(
        `chromaRatio must be in [0, 1]. Step ${step.step} has chromaRatio=${step.chromaRatio}.`
      );
    }
  }
}
