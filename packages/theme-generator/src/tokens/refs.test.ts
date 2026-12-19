import { describe, it, expect } from 'vitest';
import { blendRef, isBlendRef, parseBlend, parseRef, resolveRef } from './refs.js';
import { buildPrimitives } from './primitives.js';
import { validateAccents } from '../input/validate.js';
import { hexToOklch } from '../color/convert.js';

const primitives = buildPrimitives(validateAccents(['#FF5100']).accents, { accents: ['#FF5100'], themeName: 't' });

describe('blend refs', () => {
  it('parses and rebuilds weighted terms', () => {
    const ref = 'primary.500*55+neutral.800*45';
    expect(isBlendRef(ref)).toBe(true);
    expect(parseRef(ref)).toBeNull();
    expect(parseBlend(ref)).toEqual([{ ref: 'primary.500', weight: 0.55 }, { ref: 'neutral.800', weight: 0.45 }]);
    expect(blendRef(parseBlend(ref))).toBe(ref);
  });

  it('mixes in OKLAB, as color-mix(in oklab, …) does', () => {
    expect(resolveRef('white*50+black*50', primitives)).toBe(resolveRef('white*50+black*50', primitives));
    const grey = hexToOklch(resolveRef('white*50+black*50', primitives)!);
    expect(grey.l).toBeCloseTo(0.5, 2);
    expect(resolveRef('primary.500*100+white*0', primitives)).toBe(primitives.primary![500].hex);
  });

  it('takes any ref as a term: a two-step mix, white or black', () => {
    expect(resolveRef('neutral.50/100@50*88+primary.500*12', primitives)).toMatch(/^#[0-9a-f]{6}$/);
    expect(resolveRef('primary.500*16+neutral.800*67.2+black*16.8', primitives)).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('returns null when a term names a ramp that is not there', () => {
    expect(resolveRef('tertiary.500*50+white*50', primitives)).toBeNull();
  });
});

describe('hex refs', () => {
  it('stand for themselves', () => {
    expect(parseRef('#bf1751')).toBeNull();
    expect(resolveRef('#bf1751', primitives)).toBe('#bf1751');
  });
});
