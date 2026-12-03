import type { Oklch, PrimitiveTokens, Scale, ScaleName } from '../types.js';
import { SCALE_STEPS } from '../types.js';
import { gamutMap, oklchToHex } from './convert.js';
import { pinAccentSteps } from './darkLift.js';

/**
 * Default chroma multiplier for the dim-mode colour ramps. Dim is light mode
 * toned down: the same steps, one deeper, with accents and status colours
 * pulled back so nothing shouts on the softer ground.
 */
export const DEFAULT_DIM_CHROMA = 0.8;

/** Lowest chroma multiplier accepted; below this accents turn muddy. */
export const MIN_DIM_CHROMA = 0.5;

/** The colour ramps that get toned down. Neutral is left alone: dim draws its surfaces from the same greys. */
const TONED: ScaleName[] = ['primary', 'secondary', 'tertiary', 'error', 'warning', 'success', 'info'];

function entry(raw: Oklch) {
  return { oklch: gamutMap(raw), hex: oklchToHex(raw) };
}

/**
 * Dim refs sit one step deeper than light, and chroma climbs steeply toward
 * the mid steps, so scaling each step's own chroma would still leave dim tints
 * louder than light's (100 → 200 nearly doubles it). Each step instead takes
 * the chroma of the step above, its light counterpart, times `factor`: every
 * dim colour keeps `factor` of the saturation it had in light mode.
 */
export function toneDownScale(scale: Scale, factor: number): Scale {
  const toned = {} as Scale;
  SCALE_STEPS.forEach((step, i) => {
    const counterpart = scale[SCALE_STEPS[Math.max(i - 1, 0)]];
    toned[step] = entry({ ...scale[step].oklch, c: counterpart.oklch.c * factor });
  });
  return toned;
}

/**
 * The primitives dim mode resolves against: every colour ramp toned down to
 * `chroma` of its light-mode saturation. The primary action's fill and its
 * hover (primary 500 and 600) are left as they are, so the accent is the
 * colour that was picked in every mode. With chroma 1 it returns the light
 * primitives as-is.
 */
export function buildDimPrimitives(primitives: PrimitiveTokens, chroma: number): PrimitiveTokens {
  if (chroma === 1) return primitives;
  const dim: PrimitiveTokens = { ...primitives };
  for (const name of TONED) {
    const scale = primitives[name];
    if (scale) dim[name] = toneDownScale(scale, chroma);
  }
  if (primitives.primary && dim.primary) {
    dim.primary = pinAccentSteps(dim.primary, primitives.primary);
  }
  return dim;
}
