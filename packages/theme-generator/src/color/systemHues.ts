import type { Scale, ScaleStep, SystemHueName } from '../types.js';
import { generateScale } from './scale.js';

/**
 * The fixed OKLCH hue each status colour is anchored to. The accent never
 * sets them: it only nudges one aside when the two would collide
 * (`statusHues`), so error, warning, success and info read as four different
 * colours whatever the accent is, a grey or a dark, greyish one included.
 */
export const DEFAULT_SYSTEM_HUES: Record<SystemHueName, number> = {
  error: 27,
  warning: 75,
  success: 147,
  info: 255,
};

/** Within this many degrees of the accent, a status hue steps aside. */
export const STATUS_COLLISION_GAP = 24;
/** The most a status hue moves for the accent. */
export const STATUS_MAX_NUDGE = 16;
/** Error and warning are neighbours on the wheel; they stay at least this far apart. */
export const MIN_ERROR_WARNING_GAP = 44;
/** An accent with less chroma than this has no hue worth stepping aside for. */
const NUDGE_MIN_ACCENT_CHROMA = 0.06;
/**
 * Status colours keep at least this chroma, so a dark or greyish accent can't
 * drain them to four near-identical greys. A vivid accent still sets it
 * (90% of the accent's chroma) when that is higher.
 */
export const MIN_STATUS_CHROMA = 0.14;

const wrapHue = (h: number) => ((h % 360) + 360) % 360;
/** Signed hue distance a → b in degrees, -180..180. */
export const hueDelta = (a: number, b: number) => ((b - a + 540) % 360) - 180;

/**
 * The status hues for an accent: each fixed anchor, unless the accent sits
 * within `STATUS_COLLISION_GAP` of it, when it steps away from the accent by
 * up to `STATUS_MAX_NUDGE`. Error and warning are then held at least
 * `MIN_ERROR_WARNING_GAP` apart (the one farther from the accent moves). A hue
 * in `overrides` is taken as given and never nudged.
 */
export function statusHues(
  accentHue: number,
  accentChroma: number,
  overrides: Partial<Record<SystemHueName, number>> = {}
): Record<SystemHueName, number> {
  const hues = { ...DEFAULT_SYSTEM_HUES };
  const names = Object.keys(hues) as SystemHueName[];
  const fixed = (name: SystemHueName) => overrides[name] !== undefined;

  if (accentChroma >= NUDGE_MIN_ACCENT_CHROMA && Number.isFinite(accentHue)) {
    for (const name of names) {
      if (fixed(name)) continue;
      const anchor = DEFAULT_SYSTEM_HUES[name];
      const d = hueDelta(accentHue, anchor);
      if (Math.abs(d) < STATUS_COLLISION_GAP) {
        const away = d === 0 ? (name === 'error' ? -1 : 1) : Math.sign(d);
        hues[name] = wrapHue(anchor + away * Math.min(STATUS_MAX_NUDGE, STATUS_COLLISION_GAP - Math.abs(d)));
      }
    }
  }

  for (const name of names) if (fixed(name)) hues[name] = overrides[name]!;

  const gap = hueDelta(hues.error, hues.warning);
  if (gap < MIN_ERROR_WARNING_GAP && !(fixed('error') && fixed('warning'))) {
    const deficit = MIN_ERROR_WARNING_GAP - gap;
    const errorFarther = Math.abs(hueDelta(accentHue, hues.error)) >= Math.abs(hueDelta(accentHue, hues.warning));
    if (fixed('warning') || (!fixed('error') && errorFarther)) hues.error = wrapHue(hues.error - deficit);
    else hues.warning = wrapHue(hues.warning + deficit);
  }
  return hues;
}

/**
 * The four status ramps. Hues come from `statusHues` (fixed anchors, nudged
 * only out of the accent's way); chroma is 90% of the accent's, but never
 * below `MIN_STATUS_CHROMA`.
 *
 * `accentHue` is the first accent's OKLCH hue. Without it no hue is nudged.
 * `accentIsLowChroma` is kept for compatibility; a grey accent no longer
 * moves the status hues (it used to send all four to one blue).
 */
export function generateSystemScales(
  accentPeakChroma: number,
  _accentIsLowChroma: boolean,
  curve: ScaleStep[],
  overrides?: Partial<Record<SystemHueName, number>>,
  accentHue: number = Number.NaN
): Record<SystemHueName, Scale> {
  const hues = statusHues(accentHue, Number.isFinite(accentHue) ? accentPeakChroma : 0, overrides);
  const systemChroma = Math.max(accentPeakChroma * 0.9, MIN_STATUS_CHROMA);

  return {
    error: generateScale(hues.error, systemChroma, curve),
    warning: generateScale(hues.warning, systemChroma, curve),
    success: generateScale(hues.success, systemChroma, curve),
    info: generateScale(hues.info, systemChroma, curve),
  };
}
