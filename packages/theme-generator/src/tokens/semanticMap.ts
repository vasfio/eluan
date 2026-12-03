import type { Mode, SemanticEntry, SemanticMap, TokenRef } from '../types.js';
import { SCALE_STEPS } from '../types.js';
import { parseRef } from './refs.js';

/**
 * The dim ref for a light ref: one step deeper on the same ramp, 950 staying
 * put. It is how the base theme's own dim treats colour (a tint at 100 becomes
 * 200, status text at 700 becomes 800), which keeps dim a softer light mode
 * rather than a lighter dark one. Greys do not follow it: dim's surfaces are
 * in-between steps, so every grey entry names its dim ref. A mix is returned
 * as it is.
 */
export function dimRef(light: TokenRef): TokenRef {
  const parsed = parseRef(light);
  if (!parsed || parsed.steps.length > 1) return light;
  const index = SCALE_STEPS.indexOf(parsed.steps[0]);
  const deeper = SCALE_STEPS[Math.min(index + 1, SCALE_STEPS.length - 1)];
  return `${parsed.scaleName}.${deeper}` as TokenRef;
}

/** The ref an entry resolves to in `mode`; dim falls back to `dimRef(entry.light)`. */
export function modeRef(entry: SemanticEntry, mode: Mode): TokenRef {
  if (mode === 'dim') return entry.dim ?? dimRef(entry.light);
  return entry[mode];
}

/** The ground tokens an entry is checked against, as a list. */
export function contrastGrounds(entry: SemanticEntry): string[] {
  return entry.contrastAgainst === undefined ? [] : ([] as string[]).concat(entry.contrastAgainst);
}

/**
 * Pins every entry's dim ref from its light ref, so later light-mode contrast
 * corrections can't move dim along with them.
 */
export function withDimRefs(map: SemanticMap): SemanticMap {
  const filled: SemanticMap = {};
  for (const [token, entry] of Object.entries(map)) {
    filled[token] = { ...entry, dim: modeRef(entry, 'dim') };
  }
  return filled;
}

type ModeRefs = { light: TokenRef; dim: TokenRef; dark: TokenRef };
type Checks = Pick<SemanticEntry, 'contrastAgainst' | 'minContrast' | 'allowBelowDefault'>;

/*
 * The grey steps each mode gives its surfaces, text and borders. This is
 * modes.css in @eluan/tokens, restated so contrast can be checked here; the
 * two must agree. A generated theme does not emit these: it emits the ramp
 * and the base theme derives them.
 *
 *   light  cards white, the ground paper (50), ink at 800
 *   dim    the same order a little deeper, on in-between steps
 *   dark   the ground at 950, cards at 900, raised controls at 800
 */
const BG: Record<'primary' | 'secondary' | 'tertiary' | 'quaternary' | 'quinary', ModeRefs> = {
  primary:    { light: 'white',       dim: 'neutral.50/100@50',  dark: 'neutral.900' },
  secondary:  { light: 'neutral.50',  dim: 'neutral.100/200@60', dark: 'neutral.950' },
  tertiary:   { light: 'neutral.100', dim: 'neutral.100/200@25', dark: 'neutral.800' },
  quaternary: { light: 'neutral.200', dim: 'neutral.200/300@50', dark: 'neutral.700' },
  quinary:    { light: 'neutral.300', dim: 'neutral.400',        dark: 'neutral.600' },
};

const FG: Record<'primary' | 'secondary' | 'tertiary' | 'quaternary' | 'quinary', ModeRefs> = {
  primary:    { light: 'neutral.800',        dim: 'neutral.900', dark: 'neutral.100' },
  secondary:  { light: 'neutral.700',        dim: 'neutral.800', dark: 'neutral.300' },
  tertiary:   { light: 'neutral.600/700@65', dim: 'neutral.700', dark: 'neutral.400' },
  quaternary: { light: 'neutral.500/600@65', dim: 'neutral.600', dark: 'neutral.500' },
  quinary:    { light: 'neutral.400',        dim: 'neutral.500', dark: 'neutral.600' },
};

const BORDER: Record<'primary' | 'secondary', ModeRefs> = {
  primary:   { light: 'neutral.100', dim: 'neutral.100/200@25', dark: 'neutral.900/800@50' },
  secondary: { light: 'neutral.200', dim: 'neutral.200/300@50', dark: 'neutral.800/700@50' },
};

/** The accent as picked, and its hover: the same step in every mode. */
const ACCENT: ModeRefs = { light: 'primary.500', dim: 'primary.500', dark: 'primary.500' };
const ACCENT_HOVER: ModeRefs = { light: 'primary.600', dim: 'primary.600', dark: 'primary.600' };
const WHITE: ModeRefs = { light: 'white', dim: 'white', dark: 'white' };

/**
 * White on the accent is the look, and it holds down to the 3:1 UI tier. An
 * accent too light for that gets ink instead (the corrector's fallback).
 */
const ON_ACCENT: Checks = { minContrast: 3.0, allowBelowDefault: true };
/**
 * Text on the accent is checked on the fill and its hover together, so every
 * state gets the same colour: a label never turns from ink to white on press.
 */
const ON_ACCENT_GROUNDS = ['action-primary-bg', 'action-primary-bg-hover'];

/** A token the base theme derives from the greys: checked here, not emitted. */
const grey = (refs: ModeRefs, role: SemanticEntry['role'], checks: Checks = {}): SemanticEntry => ({
  ...refs,
  role,
  inherit: true,
  ...checks,
});

const text = (against: string | string[]): Checks => ({ contrastAgainst: against, minContrast: 4.5 });

export function buildSemanticMap(): SemanticMap {
  return withDimRefs({
    // ── Base greys ─────────────────────────────────────────────
    'backgrounds-primary':      grey(BG.primary, 'bg'),
    'backgrounds-secondary':    grey(BG.secondary, 'bg'),
    'backgrounds-tertiary':     grey(BG.tertiary, 'bg'),
    'backgrounds-quaternary':   grey(BG.quaternary, 'bg'),
    'backgrounds-quinary':      grey(BG.quinary, 'bg'),
    // Ink sits on the card, the ground and a neutral fill (the Secondary button).
    'foregrounds-primary':      grey(FG.primary, 'fg', text(['backgrounds-primary', 'backgrounds-secondary', 'backgrounds-tertiary'])),
    'foregrounds-secondary':    grey(FG.secondary, 'fg', text(['backgrounds-primary', 'backgrounds-secondary'])),
    // Muted text: body copy, so it meets the text floor on card and ground.
    'foregrounds-tertiary':     grey(FG.tertiary, 'fg', text(['backgrounds-primary', 'backgrounds-secondary'])),
    // Captions and placeholders: the 3:1 tier, on card and ground.
    'foregrounds-quaternary':   grey(FG.quaternary, 'fg', { contrastAgainst: ['backgrounds-primary', 'backgrounds-secondary'], minContrast: 3.0, allowBelowDefault: true }),
    'foregrounds-quinary':      grey(FG.quinary, 'fg'),
    'borders-primary':          grey(BORDER.primary, 'border'),
    'borders-secondary':        grey(BORDER.secondary, 'border'),

    // ── Container ──────────────────────────────────────────────
    'container-bg':             grey(BG.primary, 'bg'),
    // A quiet fill: the hairline's shade.
    'container-bg-alt':         grey(BORDER.primary, 'bg'),
    'container-bg-inverse':     grey(FG.secondary, 'bg'),
    'container-border':         grey(BORDER.primary, 'border'),
    'container-border-alt':     grey(BORDER.secondary, 'border'),
    'container-border-inverse': grey(FG.tertiary, 'border'),
    'container-fg':             grey(FG.primary, 'fg', text('container-bg')),
    'container-fg-alt':         grey(FG.secondary, 'fg', text('container-bg')),
    'container-fg-inverse':     grey(BG.primary, 'fg', text('container-bg-inverse')),

    // ── Interactive ────────────────────────────────────────────
    'interactive-bg':           grey(BG.primary, 'bg'),
    'interactive-bg-alt':       grey(BG.secondary, 'bg'),
    'interactive-bg-alt2':      grey(BORDER.primary, 'bg'),
    'interactive-bg-disabled':  grey(BG.tertiary, 'bg'),
    'interactive-bg-hover':     grey(BG.tertiary, 'bg'),
    // Switches, checks, sliders and progress take the accent from the primary
    // action; the base theme points these at it, so they follow what is
    // emitted there.
    'interactive-bg-active':    grey(ACCENT, 'bg'),
    'interactive-bg-selected':  grey(ACCENT, 'bg'),
    'interactive-bg-inverse':   grey(FG.primary, 'bg'),
    'interactive-border':       grey(BORDER.primary, 'border'),
    'interactive-border-alt':   grey(BORDER.secondary, 'border'),
    'interactive-border-disabled': grey(BORDER.primary, 'border'),
    'interactive-fg':           grey(FG.primary, 'fg', text('interactive-bg')),
    // Placeholders, unselected tabs and segments, descriptions.
    'interactive-fg-alt':       grey(FG.tertiary, 'fg', text(['interactive-bg', 'interactive-bg-alt'])),
    'interactive-fg-readonly':  grey(FG.secondary, 'fg', text('interactive-bg')),
    'interactive-fg-disabled':  grey(FG.quinary, 'fg'),
    'interactive-fg-active':    grey(WHITE, 'fg', { contrastAgainst: ON_ACCENT_GROUNDS, ...ON_ACCENT }),
    'interactive-fg-selected':  grey(WHITE, 'fg', { contrastAgainst: ON_ACCENT_GROUNDS, ...ON_ACCENT }),
    'interactive-fg-inverse':   grey(BG.primary, 'fg', text('interactive-bg-inverse')),

    // ── Action Primary ─────────────────────────────────────────
    // The accent as picked, in every mode, with white on it.
    'action-primary-bg':          { ...ACCENT, role: 'bg' },
    'action-primary-bg-hover':    { ...ACCENT_HOVER, role: 'bg' },
    'action-primary-bg-active':   { ...ACCENT_HOVER, role: 'bg' },
    'action-primary-bg-selected': { ...ACCENT_HOVER, role: 'bg' },
    'action-primary-bg-disabled': { light: 'primary.100', dark: 'primary.900',  role: 'bg' },
    'action-primary-bg-inverse':  grey(BG.primary, 'bg'),
    'action-primary-fg':          { ...WHITE, role: 'fg', contrastAgainst: ON_ACCENT_GROUNDS, ...ON_ACCENT },
    'action-primary-fg-disabled': grey(FG.quinary, 'fg'),
    'action-primary-fg-active':   { ...WHITE, role: 'fg', contrastAgainst: ON_ACCENT_GROUNDS, ...ON_ACCENT },
    'action-primary-fg-selected': { ...WHITE, role: 'fg', contrastAgainst: ON_ACCENT_GROUNDS, ...ON_ACCENT },
    'action-primary-fg-inverse':  { light: 'primary.700', dark: 'primary.200',  role: 'fg', contrastAgainst: 'action-primary-bg-inverse', minContrast: 4.5 },

    // ── Action Secondary ───────────────────────────────────────
    // The Outline button. Neutral in the look: a raised surface with ink on it.
    'action-secondary-bg-hover':     grey(BG.tertiary, 'bg'),
    'action-secondary-bg-active':    grey(BG.quaternary, 'bg'),
    'action-secondary-bg-selected':  grey(BG.quaternary, 'bg'),
    'action-secondary-bg-disabled':  grey(BG.tertiary, 'bg'),
    'action-secondary-border':       grey(BORDER.secondary, 'border'),
    'action-secondary-border-alt':   grey(FG.quaternary, 'border'),
    'action-secondary-border-disabled': grey(BORDER.primary, 'border'),
    'action-secondary-border-inverse':  grey(BG.secondary, 'border'),
    'action-secondary-fg':           grey(FG.primary, 'fg', text(['backgrounds-primary', 'backgrounds-secondary'])),
    'action-secondary-fg-alt':       grey(FG.primary, 'fg'),
    'action-secondary-fg-disabled':  grey(FG.quinary, 'fg'),
    'action-secondary-fg-active':    grey(FG.primary, 'fg', text('action-secondary-bg-active')),
    'action-secondary-fg-selected':  grey(FG.primary, 'fg', text('action-secondary-bg-selected')),
    'action-secondary-fg-inverse':   grey(FG.primary, 'fg'),

    // ── Action Tertiary ────────────────────────────────────────
    // The Ghost button: ink on the card or the ground, a quiet fill on hover.
    'action-tertiary-bg':            grey(BG.primary, 'bg'),
    'action-tertiary-bg-alt':        grey(BG.secondary, 'bg'),
    'action-tertiary-bg-hover':      grey(BG.secondary, 'bg'),
    'action-tertiary-bg-active':     grey(BG.tertiary, 'bg'),
    'action-tertiary-bg-selected':   grey(BG.tertiary, 'bg'),
    'action-tertiary-bg-disabled':   grey(BG.primary, 'bg'),
    'action-tertiary-bg-inverse':    grey(BG.primary, 'bg'),
    'action-tertiary-border':        grey(BORDER.secondary, 'border'),
    'action-tertiary-border-alt':    grey(BORDER.primary, 'border'),
    'action-tertiary-border-disabled': grey(BORDER.primary, 'border'),
    'action-tertiary-border-inverse':  grey(BG.secondary, 'border'),
    'action-tertiary-fg':            grey(FG.primary, 'fg', text(['action-tertiary-bg', 'action-tertiary-bg-alt'])),
    'action-tertiary-fg-alt':        grey(FG.primary, 'fg'),
    'action-tertiary-fg-disabled':   grey(FG.quinary, 'fg'),
    'action-tertiary-fg-active':     grey(FG.primary, 'fg', text('action-tertiary-bg-active')),
    'action-tertiary-fg-selected':   grey(FG.primary, 'fg', text('action-tertiary-bg-selected')),
    'action-tertiary-fg-inverse':    grey(BG.primary, 'fg'),

    // ── Action Neutral ─────────────────────────────────────────
    // The Secondary button: a grey fill that deepens on hover.
    'action-neutral-bg':             grey(BG.tertiary, 'bg'),
    'action-neutral-bg-hover':       grey(BG.quaternary, 'bg'),
    'action-neutral-fg':             grey(FG.primary, 'fg', text(['action-neutral-bg', 'action-neutral-bg-hover'])),

    // ── Destructive ────────────────────────────────────────────
    'destructive-bg':           { light: 'error.50',  dark: 'error.950', role: 'bg' },
    'destructive-bg-alt':       { light: 'error.100', dark: 'error.900', role: 'bg' },
    'destructive-bg-hover':     { light: 'error.100', dark: 'error.900', role: 'bg' },
    'destructive-bg-active':    { light: 'error.800', dark: 'error.300', role: 'bg' },
    'destructive-bg-selected':  { light: 'error.800', dark: 'error.300', role: 'bg' },
    'destructive-bg-disabled':  grey(BG.tertiary, 'bg'),
    'destructive-bg-inverse':   { light: 'error.800', dark: 'error.200', role: 'bg' },
    'destructive-border':       { light: 'error.500', dark: 'error.400', role: 'border' },
    'destructive-border-alt':   { light: 'error.800', dark: 'error.300', role: 'border' },
    'destructive-border-disabled': { light: 'error.100', dark: 'error.900', role: 'border' },
    'destructive-border-inverse':  { light: 'error.50',  dark: 'error.950', role: 'border' },
    // Checked against -bg-alt, the harder of the two grounds it sits on (Banner
    // uses the tint; Button and Badge the lighter -bg).
    'destructive-fg':           { light: 'error.700', dark: 'error.200', role: 'fg', contrastAgainst: 'destructive-bg-alt', minContrast: 4.5 },
    'destructive-fg-alt':       grey(FG.primary, 'fg'),
    'destructive-fg-disabled':  grey(FG.quinary, 'fg'),
    'destructive-fg-active':    grey(BG.primary, 'fg', text('destructive-bg-active')),
    'destructive-fg-selected':  grey(BG.primary, 'fg', text('destructive-bg-selected')),
    'destructive-fg-inverse':   { light: 'error.50',    dark: 'error.950',   role: 'fg', contrastAgainst: 'destructive-bg-inverse', minContrast: 4.5 },

    // ── Positive ───────────────────────────────────────────────
    'positive-bg':             { light: 'success.50',  dark: 'success.950', role: 'bg' },
    'positive-bg-alt':         { light: 'success.100', dark: 'success.900', role: 'bg' },
    'positive-bg-inverse':     { light: 'success.800', dark: 'success.200', role: 'bg' },
    'positive-border':         { light: 'success.500', dark: 'success.400', role: 'border' },
    'positive-border-alt':     { light: 'success.800', dark: 'success.300', role: 'border' },
    'positive-border-inverse': { light: 'success.50',  dark: 'success.950', role: 'border' },
    // Same as destructive-fg: checked against the tint Banner draws it on.
    'positive-fg':             { light: 'success.700', dark: 'success.200', role: 'fg', contrastAgainst: 'positive-bg-alt', minContrast: 4.5 },
    'positive-fg-alt':         grey(FG.primary, 'fg'),
    'positive-fg-inverse':     { light: 'success.50',  dark: 'success.950', role: 'fg', contrastAgainst: 'positive-bg-inverse', minContrast: 4.5 },

    // ── Cautionary ─────────────────────────────────────────────
    'cautionary-bg':             { light: 'warning.50',  dark: 'warning.950', role: 'bg' },
    'cautionary-bg-alt':         { light: 'warning.100', dark: 'warning.900', role: 'bg' },
    'cautionary-bg-inverse':     { light: 'warning.800', dark: 'warning.200', role: 'bg' },
    'cautionary-border':         { light: 'warning.500', dark: 'warning.400', role: 'border' },
    'cautionary-border-alt':     { light: 'warning.800', dark: 'warning.300', role: 'border' },
    'cautionary-border-inverse': { light: 'warning.50',  dark: 'warning.950', role: 'border' },
    'cautionary-fg':             { light: 'warning.700', dark: 'warning.200', role: 'fg', contrastAgainst: 'cautionary-bg', minContrast: 4.5 },
    'cautionary-fg-alt':         grey(FG.primary, 'fg'),
    'cautionary-fg-inverse':     { light: 'warning.50',  dark: 'warning.950', role: 'fg', contrastAgainst: 'cautionary-bg-inverse', minContrast: 4.5 },

    // ── Informative ────────────────────────────────────────────
    'informative-bg':             { light: 'info.50',  dark: 'info.950', role: 'bg' },
    'informative-bg-alt':         { light: 'info.100', dark: 'info.900', role: 'bg' },
    'informative-bg-inverse':     { light: 'info.800', dark: 'info.200', role: 'bg' },
    'informative-border':         { light: 'info.500', dark: 'info.400', role: 'border' },
    'informative-border-alt':     { light: 'info.800', dark: 'info.300', role: 'border' },
    'informative-border-inverse': { light: 'info.50',  dark: 'info.950', role: 'border' },
    'informative-fg':             { light: 'info.700', dark: 'info.200', role: 'fg', contrastAgainst: 'informative-bg', minContrast: 4.5 },
    'informative-fg-alt':         grey(FG.primary, 'fg'),
    'informative-fg-inverse':     { light: 'info.50',  dark: 'info.950', role: 'fg', contrastAgainst: 'informative-bg-inverse', minContrast: 4.5 },

    // ── Important ──────────────────────────────────────────────
    'important-bg':             { light: 'primary.50',  dark: 'primary.950', role: 'bg' },
    'important-bg-alt':         { light: 'primary.100', dark: 'primary.900', role: 'bg' },
    'important-bg-inverse':     { light: 'primary.800', dark: 'primary.200', role: 'bg' },
    'important-border':         { light: 'primary.500', dark: 'primary.400', role: 'border' },
    'important-border-alt':     { light: 'primary.800', dark: 'primary.300', role: 'border' },
    'important-border-inverse': { light: 'primary.50',  dark: 'primary.950', role: 'border' },
    'important-fg':             { light: 'primary.700', dark: 'primary.200', role: 'fg', contrastAgainst: 'important-bg', minContrast: 4.5 },
    'important-fg-alt':         grey(FG.primary, 'fg'),
    'important-fg-inverse':     { light: 'primary.50',  dark: 'primary.950', role: 'fg', contrastAgainst: 'important-bg-inverse', minContrast: 4.5 },

    // ── Dataviz ────────────────────────────────────────────────
    'dataviz-1-main':  { light: 'primary.500', dark: 'primary.400', role: 'decorative' },
    'dataviz-1-tint':  { light: 'primary.100', dark: 'primary.900', role: 'decorative' },
    'dataviz-1-shade': { light: 'primary.800', dark: 'primary.200', role: 'decorative' },
    'dataviz-2-main':  { light: 'info.500',    dark: 'info.400',    role: 'decorative' },
    'dataviz-2-tint':  { light: 'info.100',    dark: 'info.900',    role: 'decorative' },
    'dataviz-2-shade': { light: 'info.800',    dark: 'info.200',    role: 'decorative' },
    'dataviz-3-main':  { light: 'success.500', dark: 'success.400', role: 'decorative' },
    'dataviz-3-tint':  { light: 'success.100', dark: 'success.900', role: 'decorative' },
    'dataviz-3-shade': { light: 'success.800', dark: 'success.200', role: 'decorative' },
    'dataviz-4-main':  { light: 'primary.600', dark: 'primary.300', role: 'decorative' },
    'dataviz-4-tint':  { light: 'primary.200', dark: 'primary.800', role: 'decorative' },
    'dataviz-4-shade': { light: 'primary.900', dark: 'primary.100', role: 'decorative' },
    'dataviz-5-main':  { light: 'warning.500', dark: 'warning.400', role: 'decorative' },
    'dataviz-5-tint':  { light: 'warning.100', dark: 'warning.900', role: 'decorative' },
    'dataviz-5-shade': { light: 'warning.800', dark: 'warning.200', role: 'decorative' },
    'dataviz-6-main':  { light: 'error.500',   dark: 'error.400',   role: 'decorative' },
    'dataviz-6-tint':  { light: 'error.100',   dark: 'error.900',   role: 'decorative' },
    'dataviz-6-shade': { light: 'error.800',   dark: 'error.200',   role: 'decorative' },
    'dataviz-7-main':  { light: 'success.600', dark: 'success.300', role: 'decorative' },
    'dataviz-7-tint':  { light: 'success.200', dark: 'success.800', role: 'decorative' },
    'dataviz-7-shade': { light: 'success.900', dark: 'success.100', role: 'decorative' },
    'dataviz-8-main':  { light: 'info.600',    dark: 'info.300',    role: 'decorative' },
    'dataviz-8-tint':  { light: 'info.200',    dark: 'info.800',    role: 'decorative' },
    'dataviz-8-shade': { light: 'info.900',    dark: 'info.100',    role: 'decorative' },
  });
}
