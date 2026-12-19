import { describe, it, expect } from 'vitest';
import {
  DEFAULT_SYSTEM_HUES,
  MIN_ERROR_WARNING_GAP,
  MIN_STATUS_CHROMA,
  STATUS_COLLISION_GAP,
  generateSystemScales,
  hueDelta,
  statusHues,
} from './systemHues.js';
import { DEFAULT_CURVE } from './curves.js';
import { SCALE_STEPS } from '../types.js';

const apart = (a: number, b: number) => Math.abs(hueDelta(a, b));

describe('statusHues', () => {
  it('keeps the fixed anchors for an accent far from all of them', () => {
    expect(statusHues(200, 0.15)).toEqual(DEFAULT_SYSTEM_HUES);
  });

  it('keeps the fixed anchors for a grey accent, whatever its hue', () => {
    for (const h of [0, 27, 75, 147, 255, 320]) expect(statusHues(h, 0.02)).toEqual(DEFAULT_SYSTEM_HUES);
  });

  it('steps a status hue away from an accent that sits on it, by up to 16 degrees', () => {
    for (const [name, anchor] of Object.entries(DEFAULT_SYSTEM_HUES)) {
      for (const offset of [-20, -8, 0, 8, 20]) {
        const accent = anchor + offset;
        const hues = statusHues(accent, 0.15);
        const moved = apart(hues[name as keyof typeof hues], anchor);
        expect(moved, `${name} ${offset}`).toBeLessThanOrEqual(16 + 1e-9);
        // Never closer to the accent than the anchor was, unless the
        // error/warning gap had to move it.
        if (name === 'success' || name === 'info') {
          expect(apart(hues[name as keyof typeof hues], accent), `${name} ${offset}`).toBeGreaterThan(apart(anchor, accent));
        }
      }
    }
  });

  it('holds error and warning at least 44 degrees apart, for any accent hue', () => {
    for (let h = 0; h < 360; h += 3) {
      const hues = statusHues(h, 0.2);
      expect(hueDelta(hues.error, hues.warning), String(h)).toBeGreaterThanOrEqual(MIN_ERROR_WARNING_GAP - 1e-9);
    }
  });

  it('takes an override as given, without nudging it', () => {
    expect(statusHues(10, 0.2, { error: 10 }).error).toBe(10);
    expect(statusHues(200, 0.2, { info: 200 }).info).toBe(200);
  });

  it('only nudges inside the collision gap', () => {
    expect(statusHues(147 + STATUS_COLLISION_GAP + 1, 0.2).success).toBe(147);
  });
});

describe('generateSystemScales', () => {
  it('produces all four system scales', () => {
    const result = generateSystemScales(0.2, false, DEFAULT_CURVE);
    expect(result.error).toBeDefined();
    expect(result.warning).toBeDefined();
    expect(result.success).toBeDefined();
    expect(result.info).toBeDefined();
  });

  it('each scale has all 11 steps', () => {
    const result = generateSystemScales(0.2, false, DEFAULT_CURVE);
    for (const scaleName of ['error', 'warning', 'success', 'info'] as const) {
      for (const step of SCALE_STEPS) {
        expect(result[scaleName][step]).toBeDefined();
        expect(result[scaleName][step].hex).toMatch(/^#[0-9a-f]{6}$/);
      }
    }
  });

  it('gives a grey accent four different status colours, not one fallback blue', () => {
    const lowChroma = generateSystemScales(0.02, true, DEFAULT_CURVE, undefined, 230);
    const hexes = (['error', 'warning', 'success', 'info'] as const).map((s) => lowChroma[s][700].hex);
    expect(new Set(hexes).size).toBe(4);
  });

  it('keeps status chroma up for a dark, greyish accent', () => {
    const muted = generateSystemScales(0.04, false, DEFAULT_CURVE, undefined, 230);
    const vivid = generateSystemScales(0.25, false, DEFAULT_CURVE, undefined, 230);
    const peak = (s: typeof muted) => Math.max(...SCALE_STEPS.map((st) => s.error[st].oklch.c));
    expect(peak(muted)).toBeGreaterThan(MIN_STATUS_CHROMA * 0.5);
    expect(peak(vivid)).toBeGreaterThan(peak(muted));
  });

  it('respects hue overrides', () => {
    const standard = generateSystemScales(0.2, false, DEFAULT_CURVE);
    const custom = generateSystemScales(0.2, false, DEFAULT_CURVE, { error: 0 });
    expect(custom.error[500].hex).not.toBe(standard.error[500].hex);
  });
});
