import type { Oklch, PrimitiveTokens, ScaleName, ScaleStepValue, TokenRef } from '../types.js';
import { hexToOklch, oklchToHex } from '../color/convert.js';

function toOklab(hex: string): { l: number; a: number; b: number } {
  const { l, c, h } = hexToOklch(hex);
  const rad = ((h ?? 0) * Math.PI) / 180;
  return { l, a: c * Math.cos(rad), b: c * Math.sin(rad) };
}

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

/** True for a weighted blend of refs (`a*55+b*45`). */
export const isBlendRef = (ref: TokenRef): boolean => ref.includes('*');

/** The terms of a blend, `[{ ref, weight }]` with weights as shares (0 to 1). */
export function parseBlend(ref: TokenRef): { ref: TokenRef; weight: number }[] {
  return ref.split('+').map((term) => {
    const [r, w] = term.split('*');
    return { ref: r as TokenRef, weight: Number(w) / 100 };
  });
}

/** Builds a blend ref from terms whose weights are shares (0 to 1). */
export function blendRef(terms: { ref: TokenRef; weight: number }[]): TokenRef {
  const pct = (w: number) => String(Math.round(w * 10000) / 100);
  return terms.map((t) => `${t.ref}*${pct(t.weight)}`).join('+') as TokenRef;
}

/** Splits a ref into its ramp and step(s). `white`, `black`, a hex and a blend have neither. */
export function parseRef(ref: TokenRef): ParsedRef | null {
  if (ref === 'white' || ref === 'black' || ref.startsWith('#') || isBlendRef(ref)) return null;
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
  if (ref.startsWith('#')) return ref;
  if (isBlendRef(ref)) {
    let l = 0;
    let a = 0;
    let b = 0;
    for (const term of parseBlend(ref)) {
      const hex = resolveRef(term.ref, primitives);
      if (hex === null) return null;
      const lab = toOklab(hex);
      l += lab.l * term.weight;
      a += lab.a * term.weight;
      b += lab.b * term.weight;
    }
    return oklchToHex({ mode: 'oklch', l, c: Math.hypot(a, b), h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 });
  }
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
