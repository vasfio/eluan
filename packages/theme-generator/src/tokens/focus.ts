import type { Mode, PrimitiveTokens, ScaleStepValue, SemanticMap, TokenRef } from '../types.js';
import { checkContrast } from './contrast.js';
import { contrastGrounds, focusRefs, modeRef } from './semanticMap.js';
import { resolveRef } from './refs.js';

/** The focus outline's tier: WCAG 1.4.11, non-text contrast. */
export const FOCUS_MIN_CONTRAST = 3;

/**
 * The steps of the second accent's ramp tried for --interactive-accent, in
 * order: the colour as picked, then outward, a step darker before a step
 * lighter (light mode is the harder case: the ring is the accent as set, on
 * white).
 */
const FOCUS_STEPS: ScaleStepValue[] = [500, 600, 400, 700, 300, 800, 200];

export type FocusSolution = {
  ref: TokenRef;
  /** The focus outline's worst ratio on its grounds, per mode. */
  contrast: Record<Mode, number>;
  /** False when no step of the ramp reaches 3:1 in every mode; the closest is kept. */
  passes: boolean;
};

/** The focus outline's worst ratio on its grounds in one mode, for an accent ref. */
function focusContrast(map: SemanticMap, accent: TokenRef, mode: Mode, primitives: PrimitiveTokens): number {
  const ring = resolveRef(modeRef({ ...focusRefs(accent), role: 'border' }, mode), primitives);
  const entry = map['interactive-border-focus'];
  if (!ring || !entry) return 0;
  const grounds = contrastGrounds(entry)
    .map((g) => (map[g] ? resolveRef(modeRef(map[g], mode), primitives) : null))
    .filter((hex): hex is string => hex !== null);
  return grounds.length ? Math.min(...grounds.map((g) => checkContrast(ring, g))) : 0;
}

/**
 * Picks --interactive-accent: the step of the second accent's ramp whose
 * focus outline (as the base theme derives it per mode, see `focusRefs`)
 * clears 3:1 on the card, the ground and a raised control in light, dim and
 * dark. The same step in every mode. Writes it, and the focus refs that
 * follow from it, into the map.
 */
export function solveInteractiveAccent(
  map: SemanticMap,
  primitives: Record<Mode, PrimitiveTokens>
): { map: SemanticMap; solution: FocusSolution } {
  const modes: Mode[] = ['light', 'dim', 'dark'];
  let best: FocusSolution | null = null;
  for (const step of FOCUS_STEPS) {
    const ref = `secondary.${step}` as TokenRef;
    if (!primitives.light.secondary?.[step]) continue;
    const contrast = Object.fromEntries(
      modes.map((mode) => [mode, focusContrast(map, ref, mode, primitives[mode])])
    ) as Record<Mode, number>;
    const worst = Math.min(...Object.values(contrast));
    const candidate = { ref, contrast, passes: worst >= FOCUS_MIN_CONTRAST };
    if (candidate.passes) {
      best = candidate;
      break;
    }
    if (!best || worst > Math.min(...Object.values(best.contrast))) best = candidate;
  }
  if (!best) return { map, solution: { ref: 'secondary.500', contrast: { light: 0, dim: 0, dark: 0 }, passes: false } };

  const next: SemanticMap = {
    ...map,
    'interactive-accent': { ...map['interactive-accent'], light: best.ref, dim: best.ref, dark: best.ref },
    'interactive-border-focus': { ...map['interactive-border-focus'], ...focusRefs(best.ref) },
  };
  return { map: next, solution: best };
}
