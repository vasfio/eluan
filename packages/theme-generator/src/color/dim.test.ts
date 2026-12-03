import { describe, it, expect } from 'vitest';
import { buildDimPrimitives, toneDownScale } from './dim.js';
import { generateScale } from './scale.js';
import { DEFAULT_CURVE } from './curves.js';
import { buildPrimitives } from '../tokens/primitives.js';
import { validateAccents } from '../input/validate.js';
import { SCALE_STEPS } from '../types.js';

const scale = generateScale(150, 0.12, DEFAULT_CURVE);

describe('toneDownScale', () => {
  it("gives each step its light counterpart's chroma, scaled", () => {
    const toned = toneDownScale(scale, 0.8);

    for (let i = 1; i < SCALE_STEPS.length; i++) {
      const step = SCALE_STEPS[i];
      expect(toned[step].oklch.c, String(step)).toBeCloseTo(scale[SCALE_STEPS[i - 1]].oklch.c * 0.8, 3);
      expect(toned[step].oklch.l).toBeCloseTo(scale[step].oklch.l, 5);
      expect(toned[step].oklch.h).toBeCloseTo(scale[step].oklch.h, 1);
    }
    expect(toned[50].oklch.c).toBeCloseTo(scale[50].oklch.c * 0.8, 3);
  });

  it('leaves every dim tint quieter than the light one it replaces', () => {
    const toned = toneDownScale(scale, 0.8);

    expect(toned[200].oklch.c).toBeLessThan(scale[100].oklch.c);
    expect(toned[100].oklch.c).toBeLessThan(scale[50].oklch.c);
  });
});

describe('buildDimPrimitives', () => {
  const { accents } = validateAccents(['#2F6F5E']);
  const primitives = buildPrimitives(accents, {
    accents: ['#2F6F5E'],
    themeName: 't',
    minContrast: 4.5,
    neutralTintRatio: 0.04,
  });

  it('returns the light primitives untouched at chroma 1', () => {
    expect(buildDimPrimitives(primitives, 1)).toBe(primitives);
  });

  it('tones down colour ramps and leaves the greys alone', () => {
    const dim = buildDimPrimitives(primitives, 0.8);

    for (const name of ['primary', 'error', 'warning', 'success', 'info'] as const) {
      expect(dim[name]![300].oklch.c).toBeLessThan(primitives[name]![300].oklch.c);
    }
    expect(dim.neutral).toBe(primitives.neutral);
  });

  it("keeps the primary action's fill and hover as picked", () => {
    const dim = buildDimPrimitives(primitives, 0.8);

    expect(dim.primary![500]).toBe(primitives.primary![500]);
    expect(dim.primary![600]).toBe(primitives.primary![600]);
    expect(dim.error![500].hex).not.toBe(primitives.error![500].hex);
  });
});
