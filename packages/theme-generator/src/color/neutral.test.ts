import { describe, it, expect } from 'vitest';
import { generateNeutralScale, generateTintedNeutralScale, MAX_NEUTRAL_CHROMA } from './neutral.js';
import { DEFAULT_CURVE } from './curves.js';
import { SCALE_STEPS } from '../types.js';

describe('generateNeutralScale', () => {
  it('produces all 11 steps', () => {
    const scale = generateNeutralScale(30, 0.2, 0.04, DEFAULT_CURVE);
    for (const step of SCALE_STEPS) {
      expect(scale[step]).toBeDefined();
    }
  });

  it('chroma stays below absolute ceiling', () => {
    const scale = generateNeutralScale(30, 0.5, 0.04, DEFAULT_CURVE);
    for (const step of SCALE_STEPS) {
      expect(scale[step].oklch.c).toBeLessThanOrEqual(0.025);
    }
  });

  it('very low tint ratio produces near-zero chroma', () => {
    const scale = generateNeutralScale(30, 0.1, 0.01, DEFAULT_CURVE);
    for (const step of SCALE_STEPS) {
      expect(scale[step].oklch.c).toBeLessThanOrEqual(0.005);
    }
  });
});

describe('generateTintedNeutralScale', () => {
  const peak = (scale: ReturnType<typeof generateTintedNeutralScale>) =>
    Math.max(...SCALE_STEPS.map((step) => scale[step].oklch.c));

  it('is pure grey at strength 0', () => {
    const scale = generateTintedNeutralScale({ hue: 119, chroma: 0.05 }, 0, DEFAULT_CURVE);
    for (const step of SCALE_STEPS) {
      expect(scale[step].oklch.c).toBeCloseTo(0, 5);
    }
  });

  it('reaches the maximum at strength 1 and scales in between', () => {
    const full = generateTintedNeutralScale({ hue: 119, chroma: 0.2 }, 1, DEFAULT_CURVE);
    const half = generateTintedNeutralScale({ hue: 119, chroma: 0.2 }, 0.5, DEFAULT_CURVE);
    expect(peak(full)).toBeCloseTo(MAX_NEUTRAL_CHROMA, 3);
    expect(peak(half)).toBeCloseTo(MAX_NEUTRAL_CHROMA / 2, 3);
  });

  it("keeps the source colour's own chroma when no strength is given", () => {
    const scale = generateTintedNeutralScale({ hue: 119, chroma: 0.049 }, undefined, DEFAULT_CURVE);
    expect(peak(scale)).toBeCloseTo(0.049, 3);
  });

  it('holds a vivid source colour under the maximum', () => {
    const scale = generateTintedNeutralScale({ hue: 38, chroma: 0.22 }, undefined, DEFAULT_CURVE);
    expect(peak(scale)).toBeLessThanOrEqual(MAX_NEUTRAL_CHROMA + 0.001);
  });

  it('tapers the tint toward the lightest and darkest steps', () => {
    const scale = generateTintedNeutralScale({ hue: 119, chroma: 0.05 }, 1, DEFAULT_CURVE);
    expect(scale[50].oklch.c).toBeLessThan(scale[500].oklch.c / 5);
    expect(scale[950].oklch.c).toBeLessThan(scale[500].oklch.c / 2);
  });
});
