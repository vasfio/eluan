import { wcagContrast } from 'culori';
import type {
  ContrastCorrection,
  Mode,
  PrimitiveTokens,
  ScaleStepValue,
  SemanticMap,
  TokenRef,
} from '../types.js';
import { contrastGrounds, modeRef } from './semanticMap.js';
import { blendRef, isBlendRef, parseBlend, parseRef, resolveRef as resolveTokenRef } from './refs.js';

/** Contrast floor used when `GeneratorConfig.minContrast` is left out: WCAG AA for body text. */
export const DEFAULT_MIN_CONTRAST = 4.5;

/** Largest contrast ratio WCAG defines: black on white. */
export const MAX_CONTRAST = 21;

const ORDERED_STEPS: ScaleStepValue[] = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

export function checkContrast(fgHex: string, bgHex: string): number {
  return wcagContrast(fgHex, bgHex);
}

/** Contrast against the hardest of several grounds. */
function worstContrast(fgHex: string, bgHexes: string[]): number {
  return Math.min(...bgHexes.map((bgHex) => checkContrast(fgHex, bgHex)));
}

/**
 * Walks the fg's ramp one step at a time from `originalRef` in `direction`
 * ('light' toward the dark steps, for text on a light ground; 'dark' toward
 * the light steps) and takes the first step that passes: the smallest change
 * that fixes the pair, so brand-coloured text stays as close to its brand
 * step as contrast allows. A mix starts from whichever of its two steps is
 * further that way. Falls back to ink (the darkest or lightest grey), then
 * white or black, when no step on the ramp passes or when the ref is white or
 * black and has no ramp to walk.
 */
function shiftFgTowardsContrast(
  originalRef: TokenRef,
  bgHexes: string[],
  primitives: PrimitiveTokens,
  minContrast: number,
  direction: 'light' | 'dark'
): { ref: TokenRef; contrast: number; kind: 'step-shift' | 'hard-fallback' } | null {
  // A blend (the accent taken toward the ink, say) keeps its colour and
  // moves weight from its first term to its last, 5 points at a time, until
  // it passes: the smallest step toward the ink that fixes the pair.
  if (isBlendRef(originalRef)) {
    const terms = parseBlend(originalRef);
    if (terms.length >= 2) {
      const first = terms[0];
      const last = terms[terms.length - 1];
      for (let moved = 0.05; moved <= first.weight + 1e-9; moved += 0.05) {
        const shifted = terms.map((t) =>
          t === first ? { ...t, weight: Math.max(0, t.weight - moved) } : t === last ? { ...t, weight: t.weight + moved } : t
        );
        const ref = blendRef(shifted.filter((t) => t.weight > 1e-9));
        const hex = resolveTokenRef(ref, primitives);
        if (!hex) break;
        const ratio = worstContrast(hex, bgHexes);
        if (ratio >= minContrast) return { ref, contrast: ratio, kind: 'step-shift' };
      }
    }
  }

  const parsed = parseRef(originalRef);
  const scale = parsed ? primitives[parsed.scaleName] : undefined;
  if (parsed && !scale) return null;

  if (parsed && scale) {
    const { scaleName, steps } = parsed;
    const indexes = steps.map((step) => ORDERED_STEPS.indexOf(step));
    // A plain ref walks on from its own step. A mix sits between two, so its
    // nearer neighbour in the search direction is the first candidate.
    const mixed = steps.length > 1;
    const stepsToTry = direction === 'light'
      ? ORDERED_STEPS.slice(mixed ? Math.max(...indexes) : indexes[0] + 1)
      : ORDERED_STEPS.slice(0, mixed ? Math.min(...indexes) + 1 : indexes[0]).reverse();

    for (const step of stepsToTry) {
      const entry = scale[step];
      if (!entry) continue;
      const ratio = worstContrast(entry.hex, bgHexes);
      if (ratio >= minContrast) {
        return {
          ref: `${scaleName}.${step}` as TokenRef,
          contrast: ratio,
          kind: 'step-shift',
        };
      }
    }
  }

  const ink = { ref: 'neutral.950' as TokenRef, hex: resolveTokenRef('neutral.950' as TokenRef, primitives) ?? '#000000' };
  const paper = { ref: 'neutral.50' as TokenRef, hex: resolveTokenRef('neutral.50' as TokenRef, primitives) ?? '#ffffff' };
  const white = { ref: 'white' as TokenRef, hex: '#ffffff' };
  const black = { ref: 'black' as TokenRef, hex: '#000000' };
  // Both lists hold all four, so text on a mid-tone fill (the accent in dark
  // mode, say) lands on the same ink it gets in light mode rather than black.
  const hardFallbacks = direction === 'light' ? [ink, black, paper, white] : [paper, white, ink, black];

  // In order of preference: the theme's own ink or paper before pure black or white.
  for (const fb of hardFallbacks) {
    const ratio = worstContrast(fb.hex, bgHexes);
    if (ratio >= minContrast) {
      return { ref: fb.ref, contrast: ratio, kind: 'hard-fallback' };
    }
  }

  const whiteRatio = worstContrast('#ffffff', bgHexes);
  const blackRatio = worstContrast('#000000', bgHexes);
  const best = whiteRatio >= blackRatio ? { ref: 'white' as TokenRef, contrast: whiteRatio } : { ref: 'black' as TokenRef, contrast: blackRatio };
  return { ref: best.ref, contrast: best.contrast, kind: 'hard-fallback' };
}

export function autoCorrect(
  map: SemanticMap,
  primitives: PrimitiveTokens,
  mode: Mode,
  defaultMinContrast: number
): { correctedMap: SemanticMap; corrections: ContrastCorrection[] } {
  const corrections: ContrastCorrection[] = [];
  const corrected = { ...map };

  for (const [tokenName, entry] of Object.entries(map)) {
    if (entry.role === 'decorative') continue;
    if (entry.role !== 'fg' && entry.role !== 'border') continue;
    // Derived from another token: fixed by moving that one (solveInteractiveAccent).
    if (entry.follows) continue;
    const bgHexes = contrastGrounds(entry)
      .flatMap((ground) => (map[ground] ? [resolveTokenRef(modeRef(map[ground], mode), primitives)] : []))
      .filter((hex): hex is string => hex !== null);
    if (bgHexes.length === 0) continue;

    const fgRef = modeRef(entry, mode);
    const fgHex = resolveTokenRef(fgRef, primitives);
    if (!fgHex) continue;

    // The config-wide minimum is a floor: per-entry values can raise it but
    // not lower it, except for entries that opt into a lower WCAG tier.
    const minContrast = entry.allowBelowDefault && entry.minContrast !== undefined
      ? entry.minContrast
      : Math.max(entry.minContrast ?? 0, defaultMinContrast);
    const ratio = worstContrast(fgHex, bgHexes);

    if (ratio >= minContrast) continue;

    // Dim grounds run from near-white pages to mid-tone buttons, so its search
    // follows the ground: toward dark text where black reads better, else light.
    const direction = mode === 'dim'
      ? (worstContrast('#000000', bgHexes) >= worstContrast('#ffffff', bgHexes) ? 'light' : 'dark')
      : mode;

    const correction = shiftFgTowardsContrast(
      fgRef,
      bgHexes,
      primitives,
      minContrast,
      direction
    );

    if (correction) {
      corrected[tokenName] = { ...corrected[tokenName], [mode]: correction.ref };

      corrections.push({
        token: tokenName,
        mode,
        originalRef: fgRef,
        correctedRef: correction.ref,
        originalContrast: ratio,
        correctedContrast: correction.contrast,
        kind: correction.kind,
      });
    }
  }

  return { correctedMap: corrected, corrections };
}
