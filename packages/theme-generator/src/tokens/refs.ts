import type { Oklch, PrimitiveTokens, ScaleName, ScaleStepValue, TokenRef } from '../types.js';
import { oklchToHex } from '../color/convert.js';

/**
 * `share` of `a` and the rest of `b`, mixed in OKLAB as the tokens'
 * `color-mix(in oklab, …)` does. OKLAB has no hue angle, so two greys with
 * very little chroma keep their tint when mixed.
 */
function mixOklab(a: Oklch, b: Oklch, share: number): Oklch {
  const t = 1 - share;
  const rad = (h: number) => ((h ?? 0) * Math.PI) / 180;
  const aa = a.c * Math.cos(rad(a.h));
  const ab = a.c * Math.sin(rad(a.h));
  const ba = b.c * Math.cos(rad(b.h));
  const bb = b.c * Math.sin(rad(b.h));
  const ma = aa + (ba - aa) * t;
  const mb = ab + (bb - ab) * t;
  return {
    mode: 'oklch',
    l: a.l + (b.l - a.l) * t,
    c: Math.hypot(ma, mb),
    h: ((Math.atan2(mb, ma) * 180) / Math.PI + 360) % 360,
  };
}

export type ParsedRef = {
  scaleName: ScaleName;
  /** One step for a plain ref, two for a mix. */
  steps: ScaleStepValue[];
  /** Share of the first step in a mix, 0 to 1. 1 for a plain ref. */
  share: number;
};

/** Splits a ref into its ramp and step(s). `white` and `black` have neither. */
export function parseRef(ref: TokenRef): ParsedRef | null {
  if (ref === 'white' || ref === 'black') return null;
  const [scaleName, rest] = ref.split('.') as [ScaleName, string];
  const [stepPart, sharePart] = rest.split('@');
  const steps = stepPart.split('/').map((s) => Number(s) as ScaleStepValue);
  return { scaleName, steps, share: sharePart === undefined ? 1 : Number(sharePart) / 100 };
}

/**
 * The hex a ref stands for in `primitives`, or null when the ramp or step is
 * not there. A mix is interpolated in OKLAB, as `color-mix(in oklab, …)` does.
 */
export function resolveRef(ref: TokenRef, primitives: PrimitiveTokens): string | null {
  if (ref === 'white') return '#ffffff';
  if (ref === 'black') return '#000000';
  const parsed = parseRef(ref);
  if (!parsed) return null;
  const scale = primitives[parsed.scaleName];
  if (!scale) return null;
  const [first, second] = parsed.steps.map((step) => scale[step]);
  if (!first) return null;
  if (parsed.steps.length === 1) return first.hex;
  if (!second) return null;
  return oklchToHex(mixOklab(first.oklch, second.oklch, parsed.share));
}

/** `resolveRef`, throwing on a ref that names a ramp or step that is not there. */
export function resolveHex(ref: TokenRef, primitives: PrimitiveTokens): string {
  const hex = resolveRef(ref, primitives);
  if (hex === null) {
    const parsed = parseRef(ref);
    const scale = parsed && primitives[parsed.scaleName];
    throw new Error(
      scale || !parsed
        ? `Invalid token reference "${ref}": scale "${parsed?.scaleName}" has no step ${parsed?.steps.join('/')}.`
        : `Invalid token reference "${ref}": unknown scale "${parsed.scaleName}".`
    );
  }
  return hex;
}
