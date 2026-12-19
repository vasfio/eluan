import { describe, it, expect } from 'vitest';
import { generateTheme, computeInputHash } from './generate.js';
import { compileCreateThemeTokens, compileResolvedTokens, compileSemanticJSON } from './compile/css.js';
import { checkContrast } from './tokens/contrast.js';
import { contrastGrounds } from './tokens/semanticMap.js';
import { resolveRef } from './tokens/refs.js';
import { hexToOklch } from './color/convert.js';
import type { GeneratorConfig, GeneratorResult, Mode, TokenRef } from './types.js';

const ORANGE_CONFIG: GeneratorConfig = {
  accents: ['#FF4A2C'],
  themeName: 'test-orange',
  minContrast: 4.5,
  neutralTintRatio: 0.04,
};

/** Every token resolved in every mode, emitted by the theme or left to the base. */
function resolved(r: GeneratorResult): Record<Mode, Record<string, string>> {
  return {
    light: compileResolvedTokens(r.semanticMap, r.primitives, 'light'),
    dim: compileResolvedTokens(r.semanticMap, r.primitivesDim, 'dim'),
    dark: compileResolvedTokens(r.semanticMap, r.primitivesDark, 'dark'),
  };
}

const DUAL_CONFIG: GeneratorConfig = {
  accents: ['#FF4A2C', '#0F3D3E'],
  themeName: 'test-dual',
  minContrast: 4.5,
  neutralTintRatio: 0.04,
};

describe('computeInputHash', () => {
  it('is deterministic', () => {
    const hash1 = computeInputHash(ORANGE_CONFIG);
    const hash2 = computeInputHash(ORANGE_CONFIG);
    expect(hash1).toBe(hash2);
  });

  it('differs for different inputs', () => {
    const hash1 = computeInputHash(ORANGE_CONFIG);
    const hash2 = computeInputHash(DUAL_CONFIG);
    expect(hash1).not.toBe(hash2);
  });

  it('is a 12-character lowercase hex fingerprint', () => {
    expect(computeInputHash(ORANGE_CONFIG)).toMatch(/^[0-9a-f]{12}$/);
  });

  it('ignores the theme name', () => {
    const renamed = { ...ORANGE_CONFIG, themeName: 'something-else' };
    expect(computeInputHash(renamed)).toBe(computeInputHash(ORANGE_CONFIG));
  });

  // Golden vectors: the fingerprint is part of generated output, so an
  // unintended change to the hashing algorithm should fail loudly rather than
  // silently churn every generated theme.
  it('matches known fingerprints', () => {
    expect(computeInputHash(ORANGE_CONFIG)).toBe('3fb5aafa8cc9');
    expect(computeInputHash(DUAL_CONFIG)).toBe('d63881b946f3');
  });
});

describe('generateTheme', () => {
  it('produces complete result for single accent', () => {
    const result = generateTheme(ORANGE_CONFIG);

    expect(result.primitives.primary).toBeDefined();
    expect(result.primitives.neutral).toBeDefined();
    expect(result.primitives.error).toBeDefined();
    expect(result.primitives.warning).toBeDefined();
    expect(result.primitives.success).toBeDefined();
    expect(result.primitives.info).toBeDefined();

    expect(result.semanticMap).toBeDefined();
    expect(Object.keys(result.semanticMap).length).toBeGreaterThan(100);

    expect(result.css.primitives).toContain('data-theme="test-orange"');
    expect(result.css.theme).toContain('data-theme="test-orange"');

    expect(result.createThemeTokens['--color-neutral-50']).toMatch(/^#[0-9a-f]{6}$/);
    expect(result.createThemeTokens['--action-primary-bg']).toMatch(/^#[0-9a-f]{6}$/);

    expect(result.report).toContain('test-orange');
  });

  it('produces secondary scale for dual accents', () => {
    const result = generateTheme(DUAL_CONFIG);
    expect(result.primitives.secondary).toBeDefined();
  });

  it('is deterministic (byte-identical output)', () => {
    const result1 = generateTheme(ORANGE_CONFIG);
    const result2 = generateTheme(ORANGE_CONFIG);

    expect(result1.css.primitives).toBe(result2.css.primitives);
    expect(result1.css.theme).toBe(result2.css.theme);
    expect(result1.css.lightMode).toBe(result2.css.lightMode);
    expect(result1.css.darkMode).toBe(result2.css.darkMode);
    expect(result1.report).toBe(result2.report);
  });

  it('includes all required semantic tokens', () => {
    const result = generateTheme(ORANGE_CONFIG);
    const requiredTokens = [
      'container-bg', 'container-fg',
      'interactive-bg', 'interactive-fg',
      'action-primary-bg', 'action-primary-fg',
      'action-secondary-fg', 'action-secondary-border',
      'action-tertiary-bg', 'action-tertiary-fg',
      'action-ghost-fg', 'action-ghost-bg-hover',
      'interactive-accent', 'interactive-border-focus', 'container-bg-inverse',
      'destructive-bg', 'destructive-fg',
      'positive-bg', 'positive-fg',
      'cautionary-bg', 'cautionary-fg',
      'informative-bg', 'informative-fg',
      'important-bg', 'important-fg',
      'dataviz-1-main', 'dataviz-8-shade',
    ];
    const light = resolved(result).light;
    for (const token of requiredTokens) {
      expect(result.semanticMap[token]).toBeDefined();
      expect(light[`--${token}`]).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('CSS contains both light and dark mode blocks', () => {
    const result = generateTheme(ORANGE_CONFIG);
    expect(result.css.theme).toContain('data-mode="light"');
    expect(result.css.theme).toContain('data-mode="dark"');
  });

  it('handles near-achromatic input', () => {
    const config: GeneratorConfig = {
      accents: ['#888888'],
      themeName: 'gray',
      minContrast: 4.5,
      neutralTintRatio: 0.04,
    };
    const result = generateTheme(config);
    expect(result.primitives.primary).toBeDefined();
    expect(result.css.theme).toBeTruthy();
  });

  it('handles extreme-lightness input', () => {
    const config: GeneratorConfig = {
      accents: ['#FAFAFA'],
      themeName: 'white',
      minContrast: 4.5,
      neutralTintRatio: 0.04,
    };
    const result = generateTheme(config);
    expect(result.primitives.primary).toBeDefined();
  });

  it('handles three accents', () => {
    const config: GeneratorConfig = {
      accents: ['#FF4A2C', '#0F3D3E', '#6032F9'],
      themeName: 'triple',
      minContrast: 4.5,
      neutralTintRatio: 0.04,
    };
    const result = generateTheme(config);
    expect(result.primitives.primary).toBeDefined();
    expect(result.primitives.secondary).toBeDefined();
    expect(result.primitives.tertiary).toBeDefined();
  });
});

describe('minContrast floor semantics', () => {
  it('step-shift corrections honor the raised config floor', () => {
    const aaa = generateTheme({ ...ORANGE_CONFIG, minContrast: 7 });
    for (const c of aaa.corrections) {
      if (c.kind === 'step-shift') {
        expect(c.correctedContrast).toBeGreaterThanOrEqual(7);
      }
    }
  });

  it('a lax config floor cannot lower per-entry minimums', () => {
    const aa = generateTheme(ORANGE_CONFIG);
    const lax = generateTheme({ ...ORANGE_CONFIG, minContrast: 1 });
    expect(lax.corrections).toEqual(aa.corrections);
  });

  it('defaults to 4.5:1 and a 0.04 tint ratio when both are left out', () => {
    const { minContrast: _m, neutralTintRatio: _n, ...bare } = ORANGE_CONFIG;
    const defaulted = generateTheme(bare);
    expect(defaulted).toEqual(generateTheme(ORANGE_CONFIG));
    expect(computeInputHash(bare)).toBe(computeInputHash(ORANGE_CONFIG));
    expect(defaulted.report).toContain('**Min contrast:** 4.5:1');
  });

  it('rejects a minContrast outside 1 to 21', () => {
    for (const minContrast of [0, -4.5, 0.5, 22, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => generateTheme({ ...ORANGE_CONFIG, minContrast })).toThrow(/minContrast must be between 1 and 21/);
    }
    expect(() => generateTheme({ ...ORANGE_CONFIG, minContrast: 21 })).not.toThrow();
  });

  it('allowBelowDefault entries keep their own tier under a stricter floor', () => {
    const aa = generateTheme(ORANGE_CONFIG);
    const aaa = generateTheme({ ...ORANGE_CONFIG, minContrast: 7 });
    for (const token of ['foregrounds-quaternary', 'action-primary-fg']) {
      expect(aaa.semanticMap[token].allowBelowDefault).toBe(true);
      expect(aaa.corrections.map((c) => c.token)).not.toContain(token);
      expect(aaa.semanticMap[token]).toEqual(aa.semanticMap[token]);
    }
  });
});

describe('contrast corrections', () => {
  const ACCENTS = ['#2F6F5E', '#FF4A2C', '#FFD60A', '#1D4ED8', '#7C3AED'];

  // Each label against what it sits on, as styles.css derives it.
  const LABELS: Record<string, string[]> = {
    '--action-secondary-fg': ['--backgrounds-primary', '--backgrounds-secondary', '--action-secondary-bg', '--action-secondary-bg-hover', '--action-secondary-bg-active'],
    '--action-tertiary-fg': ['--action-tertiary-bg', '--action-tertiary-bg-hover', '--action-tertiary-bg-active'],
    '--action-ghost-fg': ['--backgrounds-primary', '--backgrounds-secondary'],
    '--action-ghost-fg-hover': ['--action-ghost-bg-hover'],
    '--interactive-fg-selected': ['--interactive-bg-selected'],
    '--container-fg-inverse': ['--container-bg-inverse'],
    '--destructive-solid-fg': ['--destructive-solid-bg', '--destructive-solid-bg-hover', '--destructive-solid-bg-active'],
  };

  it('keeps every button label at 4.5:1 on each fill it sits on, in every mode', () => {
    for (const accent of [...ACCENTS, '#2f3a40', '#808080']) {
      const r = generateTheme({ ...ORANGE_CONFIG, accents: [accent] });
      for (const [mode, map] of Object.entries(resolved(r))) {
        for (const [token, grounds] of Object.entries(LABELS)) {
          for (const ground of grounds) {
            const ratio = checkContrast(map[token], map[ground]);
            expect(ratio, `${accent} ${mode} ${token} on ${ground}`).toBeGreaterThanOrEqual(4.5);
          }
        }
      }
    }
  });

  it('keeps the dark Secondary and Tertiary labels at 4.5:1 over their tints on every dark surface', () => {
    // In dark the two buttons take the surface they sit on: the ground (950),
    // a card, dialog, popover or sheet (900) and a --container-bg-alt panel
    // (900/800), with the accent tint over it.
    const SURFACES = ['neutral.950', 'neutral.900', 'neutral.900/800@50'];
    const TINTS: Record<string, number[]> = { '--action-secondary-fg': [0, 6, 10], '--action-tertiary-fg': [8, 12, 16] };
    for (const accent of [...ACCENTS, '#2f3a40', '#808080']) {
      const r = generateTheme({ ...ORANGE_CONFIG, accents: [accent] });
      const dark = resolved(r).dark;
      for (const [label, pcts] of Object.entries(TINTS)) {
        for (const surface of SURFACES) {
          for (const pct of pcts) {
            const ref = (pct === 0 ? surface : `primary.500*${pct}+${surface}*${100 - pct}`) as TokenRef;
            const ground = resolveRef(ref, r.primitivesDark)!;
            expect(checkContrast(dark[label], ground), `${accent} ${label} on ${ref}`).toBeGreaterThanOrEqual(4.5);
          }
        }
      }
    }
  });

  it('models the Secondary and Tertiary labels as the accent mixed 45% toward the ink', () => {
    const r = generateTheme({ ...ORANGE_CONFIG, accents: ['#FF5100'] });
    for (const token of ['action-secondary-fg', 'action-tertiary-fg']) {
      expect(r.semanticMap[token], token).toMatchObject({ light: 'primary.500*55+neutral.800*45', dark: 'primary.500*55+neutral.100*45', inherit: true });
    }
    // In dark both buttons take the surface they sit on; the model checks the lightest a component uses (--container-bg-alt).
    expect(r.semanticMap['action-secondary-bg'].dark).toBe('neutral.900/800@50');
    expect(r.semanticMap['action-tertiary-bg-active'].dark).toBe('primary.500*16+neutral.900/800@50*84');
  });

  it('states an accent label only when a correction moved it, then in every mode, toward the ink', () => {
    for (const accent of ACCENTS) {
      const r = generateTheme({ ...ORANGE_CONFIG, accents: [accent] });
      for (const token of ['action-secondary-fg', 'action-tertiary-fg']) {
        const moved = r.corrections.filter((c) => c.token === token);
        const stated = [r.createThemeOptions.tokens, r.createThemeOptions.modes.dim, r.createThemeOptions.modes.dark].map((m) => m[`--${token}`]);
        if (moved.length === 0) {
          expect(stated, `${accent} ${token}`).toEqual([undefined, undefined, undefined]);
        } else {
          for (const value of stated) expect(value, `${accent} ${token}`).toMatch(/^#[0-9a-f]{6}$/);
          for (const c of moved) {
            const ink = (ref: string) => Number(ref.split('+')[1].split('*')[1]);
            expect(ink(c.correctedRef), `${accent} ${token} ${c.mode}`).toBeGreaterThan(ink(c.originalRef));
          }
        }
      }
    }
  });

  it('leaves the Ghost button to the base theme: ink and greys', () => {
    for (const accent of ACCENTS) {
      const r = generateTheme({ ...ORANGE_CONFIG, accents: [accent] });
      for (const token of ['action-ghost-fg', 'action-ghost-fg-hover']) {
        expect(r.semanticMap[token].light, `${accent} ${token}`).toBe(r.semanticMap['foregrounds-primary'].light);
        expect(r.createThemeTokens[`--${token}`], `${accent} ${token}`).toBeUndefined();
      }
    }
  });

  it('needs no grey corrections at the default floor, whatever the accent', () => {
    for (const accent of ACCENTS) {
      const r = generateTheme({ ...ORANGE_CONFIG, accents: [accent] });
      // Accent-derived tokens (the primary label, the Secondary and Tertiary
      // labels) may move; nothing built from the greys alone should.
      const greys = r.corrections.filter(
        (c) =>
          /^(backgrounds|foregrounds|borders|container|interactive|action-ghost|action-neutral|destructive-solid)-/.test(c.token) &&
          c.token !== 'interactive-fg-active'
      );
      expect(greys, accent).toEqual([]);
    }
  });
});

describe('dark lift', () => {
  const ACCENTS = ['#2F6F5E', '#FF4A2C', '#FFD60A', '#1D4ED8', '#7C3AED'];

  it('brightens dark-mode colours by default', () => {
    const flat = generateTheme({ ...ORANGE_CONFIG, darkLift: 0 });
    const lifted = generateTheme(ORANGE_CONFIG);
    const l = (hex: string) => checkContrast(hex, '#000000');

    const flatDark = compileCreateThemeTokens(flat.semanticMap, flat.primitivesDark, 'dark');
    const liftedDark = compileCreateThemeTokens(lifted.semanticMap, lifted.primitivesDark, 'dark');
    expect(l(liftedDark['--destructive-border'])).toBeGreaterThan(l(flatDark['--destructive-border']));
    expect(l(liftedDark['--dataviz-1-main'])).toBeGreaterThan(l(flatDark['--dataviz-1-main']));
    expect(l(liftedDark['--important-fg'])).toBeGreaterThan(l(flatDark['--important-fg']));
  });

  it('leaves the primary action as picked', () => {
    const lifted = generateTheme(ORANGE_CONFIG);
    const dark = lifted.createThemeOptions.modes.dark;

    expect(dark['--action-primary-bg']).toBe('#ff4a2c');
    expect(dark['--action-primary-bg-hover']).toBe(lifted.createThemeTokens['--action-primary-bg-hover']);
  });

  it('leaves light mode alone', () => {
    const flat = generateTheme({ ...ORANGE_CONFIG, darkLift: 0 });
    const lifted = generateTheme(ORANGE_CONFIG);

    expect(lifted.css.lightMode).toBe(flat.css.lightMode);
    expect(lifted.createThemeTokens).toEqual(flat.createThemeTokens);
  });

  it('resolves dark mode against the light primitives at 0', () => {
    const flat = generateTheme({ ...ORANGE_CONFIG, darkLift: 0 });

    expect(flat.primitivesDark).toBe(flat.primitives);
  });

  it('keeps every checked pair at its minimum in both modes', () => {
    for (const accent of ACCENTS) {
      const r = generateTheme({ ...ORANGE_CONFIG, accents: [accent] });
      const { light, dark } = resolved(r);
      const modes = { light, dark };
      for (const [token, entry] of Object.entries(r.semanticMap)) {
        const floor = entry.allowBelowDefault ? entry.minContrast! : Math.max(entry.minContrast ?? 0, 4.5);
        for (const ground of contrastGrounds(entry)) {
          for (const map of Object.values(modes)) {
            const ratio = checkContrast(map[`--${token}`], map[`--${ground}`]);
            expect(ratio, `${accent} ${token} on ${ground}`).toBeGreaterThanOrEqual(floor - 1e-6);
          }
        }
      }
    }
  });

  it('rejects a lift out of range', () => {
    expect(() => generateTheme({ ...ORANGE_CONFIG, darkLift: -0.1 })).toThrow(/darkLift/);
    expect(() => generateTheme({ ...ORANGE_CONFIG, darkLift: 0.5 })).toThrow(/darkLift/);
  });

  it('fingerprints an explicit lift and reports the one used', () => {
    expect(computeInputHash(ORANGE_CONFIG)).not.toBe(computeInputHash({ ...ORANGE_CONFIG, darkLift: 0.12 }));
    expect(generateTheme(ORANGE_CONFIG).report).toContain('**Dark lift:** 0.08');
  });
});

describe('dim mode', () => {
  const ACCENTS = ['#2F6F5E', '#FF4A2C', '#FFD60A', '#1D4ED8', '#7C3AED'];
  const lightness = (hex: string) => hexToOklch(hex).l;
  const chroma = (hex: string) => hexToOklch(hex).c;

  it('sits deeper than light mode with toned-down colour', () => {
    const { light, dim } = resolved(generateTheme(ORANGE_CONFIG));

    for (const token of ['--container-bg', '--backgrounds-secondary', '--backgrounds-tertiary', '--destructive-bg-alt']) {
      expect(lightness(dim[token]), token).toBeLessThan(lightness(light[token]));
    }
    for (const token of ['--destructive-border', '--destructive-bg-alt', '--informative-bg-alt', '--positive-bg', '--important-fg']) {
      expect(chroma(dim[token]), token).toBeLessThan(chroma(light[token]));
    }
  });

  it('keeps the accent as picked and draws its surfaces from the same greys', () => {
    const r = generateTheme({ ...ORANGE_CONFIG, accents: ['#1D4ED8'] });
    const { light, dim } = resolved(r);

    expect(r.primitivesDim.neutral).toBe(r.primitives.neutral);
    expect(dim['--action-primary-bg']).toBe('#1d4ed8');
    expect(dim['--action-primary-bg']).toBe(light['--action-primary-bg']);
    expect(Object.keys(r.createThemeOptions.modes.dim).some((k) => k.startsWith('--color-neutral-'))).toBe(false);
  });

  it('resolves dim against the light primitives at dimChroma 1', () => {
    const r = generateTheme({ ...ORANGE_CONFIG, dimChroma: 1 });

    expect(r.primitivesDim).toBe(r.primitives);
  });

  it('leaves light and dark mode alone', () => {
    const plain = generateTheme({ ...ORANGE_CONFIG, dimChroma: 1 });
    const toned = generateTheme(ORANGE_CONFIG);

    expect(toned.css.lightMode).toBe(plain.css.lightMode);
    expect(toned.css.darkMode).toBe(plain.css.darkMode);
    expect(toned.createThemeOptions.tokens).toEqual(plain.createThemeOptions.tokens);
    expect(toned.createThemeOptions.modes.dark).toEqual(plain.createThemeOptions.modes.dark);
  });

  it('keeps every checked pair at its minimum', () => {
    for (const accent of ACCENTS) {
      const r = generateTheme({ ...ORANGE_CONFIG, accents: [accent] });
      const { dim } = resolved(r);
      for (const [token, entry] of Object.entries(r.semanticMap)) {
        const floor = entry.allowBelowDefault ? entry.minContrast! : Math.max(entry.minContrast ?? 0, 4.5);
        for (const ground of contrastGrounds(entry)) {
          const ratio = checkContrast(dim[`--${token}`], dim[`--${ground}`]);
          expect(ratio, `${accent} ${token} on ${ground}`).toBeGreaterThanOrEqual(floor - 1e-6);
        }
      }
    }
  });

  it('writes dim into the CSS and semantic JSON', () => {
    const r = generateTheme(ORANGE_CONFIG);
    const json = JSON.parse(compileSemanticJSON(r.semanticMap, r.primitives, r.primitivesDark, r.primitivesDim));

    expect(r.css.dimMode).toContain('[data-theme="test-orange"][data-mode="dim"],');
    expect(r.css.dimMode).toContain('[data-theme="test-orange"][data-mode="Dim"] {');
    const { dim } = resolved(r);

    expect(r.css.dimMode).toContain(`--backgrounds-primary: ${dim['--backgrounds-primary']};`);
    expect(r.css.dimMode).toContain(`--borders-primary: ${dim['--borders-primary']};`);
    expect(r.css.dimMode).toContain(`--accent-main: ${r.primitivesDim.primary![600].hex};`);
    expect(r.css.dimMode).toContain(`--error-foreground: ${r.primitivesDim.error![800].hex};`);
    expect(r.css.theme).toContain(`--destructive-fg: ${dim['--destructive-fg']}; /* error.800 */`);
    expect(json['container-bg'].dim).toEqual({ $value: dim['--container-bg'], $ref: 'neutral.50/100@50' });
    expect(json['container-bg'].inherit).toBe(true);
    expect(json['destructive-fg'].inherit).toBeUndefined();
  });

  it('rejects options out of range', () => {
    expect(() => generateTheme({ ...ORANGE_CONFIG, dimChroma: 0.4 })).toThrow(/dimChroma/);
    expect(() => generateTheme({ ...ORANGE_CONFIG, dimChroma: 1.1 })).toThrow(/dimChroma/);
  });

  it('fingerprints explicit options and reports the ones used', () => {
    const report = generateTheme(ORANGE_CONFIG).report;

    expect(computeInputHash(ORANGE_CONFIG)).not.toBe(computeInputHash({ ...ORANGE_CONFIG, dimChroma: 0.9 }));
    expect(report).toContain('**Dim chroma:** 0.8');
  });
});

describe('greys', () => {
  it('states the ramp once and leaves every grey token to the base theme', () => {
    const r = generateTheme(ORANGE_CONFIG);
    const { tokens, modes } = r.createThemeOptions;

    expect(tokens['--color-neutral-0']).toBe('#ffffff');
    for (const step of [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const) {
      expect(tokens[`--color-neutral-${step}`], String(step)).toBe(r.primitives.neutral![step].hex);
    }
    for (const map of [tokens, modes.dim, modes.dark]) {
      for (const token of ['--backgrounds-primary', '--foregrounds-tertiary', '--borders-primary', '--container-bg', '--interactive-fg-alt', '--action-secondary-fg']) {
        expect(map[token], token).toBeUndefined();
      }
    }
    for (const map of [modes.dim, modes.dark]) {
      expect(Object.keys(map).some((k) => k.startsWith('--color-neutral-'))).toBe(false);
    }
  });

  it('puts the ramp in the drop-in theme on a selector that outranks the base', () => {
    const r = generateTheme(ORANGE_CONFIG);

    expect(r.css.theme).toContain(`[data-theme="test-orange"][data-mode] {\n  --color-neutral-0: #ffffff;\n  --color-neutral-50: ${r.primitives.neutral![50].hex};`);
    expect(r.css.primitives).toContain('--color-neutral-0: #ffffff;');
  });

  it("resolves the grey tokens the way the base theme's modes do", () => {
    const r = generateTheme(ORANGE_CONFIG);
    const grey = r.primitives.neutral!;
    const { light, dim, dark } = resolved(r);
    const l = (hex: string) => hexToOklch(hex).l;

    expect(light['--backgrounds-primary']).toBe('#ffffff');
    expect(light['--backgrounds-secondary']).toBe(grey[50].hex);
    expect(light['--foregrounds-primary']).toBe(grey[800].hex);
    expect(light['--borders-primary']).toBe(grey[100].hex);
    expect(dark['--backgrounds-secondary']).toBe(grey[950].hex);
    expect(dark['--backgrounds-primary']).toBe(grey[900].hex);
    expect(dark['--backgrounds-tertiary']).toBe(grey[800].hex);
    // In-between steps
    expect(l(light['--foregrounds-tertiary'])).toBeLessThan(l(grey[600].hex));
    expect(l(light['--foregrounds-tertiary'])).toBeGreaterThan(l(grey[700].hex));
    expect(l(dim['--backgrounds-primary'])).toBeLessThan(l(grey[50].hex));
    expect(l(dim['--backgrounds-primary'])).toBeGreaterThan(l(grey[100].hex));
    expect(l(dark['--borders-primary'])).toBeGreaterThan(l(grey[900].hex));
    expect(l(dark['--borders-primary'])).toBeLessThan(l(grey[800].hex));
  });

  it('states a grey token a correction moved, in every mode, and keeps the mode CSS in step', () => {
    // At 7:1 muted text is corrected off its default mix
    const r = generateTheme({ ...ORANGE_CONFIG, minContrast: 7 });
    const { tokens, modes } = r.createThemeOptions;
    const all = resolved(r);

    expect(r.corrections.map((c) => c.token)).toContain('foregrounds-tertiary');
    expect(tokens['--foregrounds-tertiary']).toBe(all.light['--foregrounds-tertiary']);
    expect(modes.dim['--foregrounds-tertiary']).toBe(all.dim['--foregrounds-tertiary']);
    expect(modes.dark['--foregrounds-tertiary']).toBe(all.dark['--foregrounds-tertiary']);
    expect(r.css.lightMode).toContain(`--foregrounds-tertiary: ${tokens['--foregrounds-tertiary']};`);
    expect(r.css.dimMode).toContain(`--foregrounds-tertiary: ${modes.dim['--foregrounds-tertiary']};`);
    for (const mode of ['light', 'dim', 'dark'] as const) {
      expect(checkContrast(all[mode]['--foregrounds-tertiary'], all[mode]['--backgrounds-secondary']), mode).toBeGreaterThanOrEqual(7);
    }
  });
});

describe('the accent', () => {
  it('is the colour as picked, in every mode, with white on it', () => {
    const r = generateTheme({ ...ORANGE_CONFIG, accents: ['#FF5100'] });
    const { tokens, modes } = r.createThemeOptions;

    expect(r.primitives.primary![500].hex).toBe('#ff5100');
    for (const map of [tokens, modes.dim, modes.dark]) {
      expect(map['--action-primary-bg']).toBe('#ff5100');
      expect(map['--action-primary-fg']).toBe('#ffffff');
    }
  });

  it('says so in the report when white on it is under the configured floor', () => {
    const r = generateTheme({ ...ORANGE_CONFIG, accents: ['#FF5100'] });

    expect(checkContrast('#ffffff', '#ff5100')).toBeLessThan(4.5);
    expect(r.report).toContain('## Primary action text');
    expect(r.report).toMatch(/White on the accent is 3\.\d\d:1/);
    expect(generateTheme({ ...ORANGE_CONFIG, accents: ['#1D4ED8'] }).report).not.toContain('## Primary action text');
  });

  it('gets ink instead of white when it is too light, the same ink in every mode', () => {
    const r = generateTheme({ ...ORANGE_CONFIG, accents: ['#FACC15'] });
    const { tokens, modes } = r.createThemeOptions;
    const ink = r.primitives.neutral![950].hex;

    for (const map of [tokens, modes.dim, modes.dark]) {
      expect(map['--action-primary-fg']).toBe(ink);
      expect(checkContrast(map['--action-primary-fg'], map['--action-primary-bg'])).toBeGreaterThanOrEqual(4.5);
    }
    // A yellow is still inside the range a ramp can centre on
    expect(r.primitives.primary![500].hex).toBe('#facc15');
    expect(r.report).not.toContain('than a ramp can centre on');
  });

  it('uses one text colour for every state of the primary action', () => {
    // Amber: white passes on the hover fill but not on the fill itself
    const r = generateTheme({ ...ORANGE_CONFIG, accents: ['#F59E0B'] });
    for (const map of Object.values(resolved(r))) {
      const fg = map['--action-primary-fg'];
      for (const token of ['--action-primary-fg-active', '--action-primary-fg-selected', '--interactive-fg-active']) {
        expect(map[token], token).toBe(fg);
      }
      for (const ground of ['--action-primary-bg', '--action-primary-bg-hover', '--action-primary-bg-active']) {
        expect(checkContrast(fg, map[ground]), ground).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('warns and moves step 500 when the accent is too dark to centre a ramp on', () => {
    const r = generateTheme({ ...ORANGE_CONFIG, accents: ['#0B1F3A'] });

    expect(r.report).toMatch(/darker .* than a ramp can centre on/);
    expect(r.primitives.primary![500].hex).not.toBe('#0b1f3a');
  });

  it('reproduces the built-in theme from its own accent and grey', () => {
    const r = generateTheme({ ...ORANGE_CONFIG, accents: ['#FF5100'], neutral: '#909876' });
    const grey = r.primitives.neutral!;

    // --color-concrete-* in @eluan/tokens, give or take a digit of rounding
    const concrete = { 50: '#fafbf9', 100: '#eef0eb', 200: '#d7dace', 500: '#909876', 800: '#3f4332', 950: '#1b1d15' } as const;
    for (const [step, hex] of Object.entries(concrete)) {
      expect(checkContrast(grey[Number(step) as 50].hex, hex), step).toBeLessThan(1.01);
    }
    expect(r.corrections).toEqual([]);
  });
});

describe('dual-mode consumer outputs', () => {
  it('returns createTheme options with light tokens and dark overrides', () => {
    const r = generateTheme(ORANGE_CONFIG);

    expect(r.createThemeOptions.tokens).toEqual(r.createThemeTokens);
    expect(r.createThemeOptions.modes.dark).toEqual(
      compileCreateThemeTokens(r.semanticMap, r.primitivesDark, 'dark'),
    );
    expect(r.createThemeOptions.modes.dark['--destructive-border']).not.toBe(r.createThemeTokens['--destructive-border']);
    expect(r.createThemeOptions.modes.dim).toEqual(
      compileCreateThemeTokens(r.semanticMap, r.primitivesDim, 'dim'),
    );
  });

  it('returns a ready custom theme layered on eluan', () => {
    const r = generateTheme(ORANGE_CONFIG);
    const { css } = r.customTheme;
    const dark = css.indexOf('[data-theme-custom="test-orange"][data-mode="dark"],');

    expect(r.customTheme.name).toBe('test-orange');
    expect(r.customTheme.extends).toBe('eluan');
    expect(css.startsWith('[data-theme-custom="test-orange"] {')).toBe(true);
    expect(dark).toBeGreaterThan(0);
    expect(css).toContain('[data-theme-custom="test-orange"][data-mode="Dark"] {');
    expect(css.slice(0, dark)).toContain(`--action-primary-bg: ${r.createThemeTokens['--action-primary-bg']};`);
    expect(css.slice(dark)).toContain(`--action-primary-bg: ${r.createThemeOptions.modes.dark['--action-primary-bg']};`);
    const dim = css.indexOf('[data-theme-custom="test-orange"][data-mode="dim"],');
    expect(dim).toBeGreaterThan(0);
    expect(css).toContain('[data-theme-custom="test-orange"][data-mode="Dim"] {');
    expect(css.slice(dim, dark)).toContain(`--action-primary-bg: ${r.createThemeOptions.modes.dim['--action-primary-bg']};`);
    expect(css).not.toContain('[data-theme=');
  });

  it('escapes quotes in the theme name', () => {
    const r = generateTheme({ ...ORANGE_CONFIG, themeName: 'say "hi"' });

    expect(r.customTheme.css).toContain('[data-theme-custom="say \\"hi\\""]');
  });
});

describe('snapshot: orange theme', () => {
  const result = generateTheme(ORANGE_CONFIG);

  it('primary.500 is the accent', () => {
    expect(result.primitives.primary![500].hex).toBe('#ff4a2c');
  });

  it('neutral.50 hex is stable', () => {
    expect(result.primitives.neutral![50].hex).toMatchInlineSnapshot(`"#fbfbfa"`);
  });

  // The error hue steps aside from the orange accent (27 → about 11 degrees).
  it('error.500 hex is stable', () => {
    expect(result.primitives.error![500].hex).toMatchInlineSnapshot(`"#d5315c"`);
  });
});

describe('snapshot: dual accent theme', () => {
  const result = generateTheme(DUAL_CONFIG);

  it('primary.500 is the first accent', () => {
    expect(result.primitives.primary![500].hex).toBe('#ff4a2c');
  });

  it('secondary.500 hex is stable', () => {
    expect(result.primitives.secondary![500].hex).toMatchInlineSnapshot(`"#325e5f"`);
  });
});

describe('neutral colour and tint strength', () => {
  const hueOf = (result: ReturnType<typeof generateTheme>) => result.primitives.neutral![500].oklch.h;
  const chromaOf = (result: ReturnType<typeof generateTheme>) => result.primitives.neutral![500].oklch.c;
  const hueGap = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

  it('leaves the greys as they were when neither option is set', () => {
    const before = generateTheme(ORANGE_CONFIG);
    const again = generateTheme({ ...ORANGE_CONFIG, neutral: undefined, neutralTint: undefined });
    expect(again.primitives.neutral).toEqual(before.primitives.neutral);
    expect(again.css.theme).toBe(before.css.theme);
  });

  it('tints the greys toward the neutral colour, not the accent', () => {
    const concrete = generateTheme({ ...ORANGE_CONFIG, neutral: '#909876' });
    const accentHue = concrete.primitives.primary![500].oklch.h;
    expect(hueGap(hueOf(concrete), 118.5)).toBeLessThan(3);
    expect(hueGap(hueOf(concrete), accentHue)).toBeGreaterThan(40);
    // The neutral colour's own strength, well past the accent-derived cap
    expect(chromaOf(concrete)).toBeGreaterThan(0.04);
    // The accent ramp is untouched
    expect(concrete.primitives.primary).toEqual(generateTheme(ORANGE_CONFIG).primitives.primary);
  });

  it('neutralTint sets the strength and keeps the hue', () => {
    const soft = generateTheme({ ...ORANGE_CONFIG, neutral: '#909876', neutralTint: 0.2 });
    const strong = generateTheme({ ...ORANGE_CONFIG, neutral: '#909876', neutralTint: 1 });
    expect(chromaOf(soft)).toBeLessThan(chromaOf(strong));
    expect(hueGap(hueOf(soft), hueOf(strong))).toBeLessThan(3);
  });

  it('neutralTint alone tints toward the first accent', () => {
    const result = generateTheme({ ...ORANGE_CONFIG, neutralTint: 0.8 });
    expect(hueGap(hueOf(result), result.primitives.primary![500].oklch.h)).toBeLessThan(3);
    expect(chromaOf(result)).toBeGreaterThan(0.04);
  });

  it('"none" gives pure grey', () => {
    const result = generateTheme({ ...ORANGE_CONFIG, neutral: 'none' });
    expect(chromaOf(result)).toBeCloseTo(0, 5);
  });

  it('still meets the contrast floor at full strength', () => {
    const result = generateTheme({ ...ORANGE_CONFIG, neutral: '#909876', neutralTint: 1 });
    expect(result.corrections.every((c) => c.correctedContrast >= c.originalContrast)).toBe(true);
    expect(result.css.theme).toContain('data-mode="dark"');
  });

  it('rejects a strength outside 0 to 1 and a neutral that is not a hex', () => {
    expect(() => generateTheme({ ...ORANGE_CONFIG, neutralTint: 1.5 })).toThrow(/neutralTint/);
    expect(() => generateTheme({ ...ORANGE_CONFIG, neutralTint: -0.1 })).toThrow(/neutralTint/);
    expect(() => generateTheme({ ...ORANGE_CONFIG, neutral: 'concrete' })).toThrow(/Invalid hex/);
  });

  it('changes the input hash only when set', () => {
    expect(computeInputHash({ ...ORANGE_CONFIG, neutral: '#909876' })).not.toBe(computeInputHash(ORANGE_CONFIG));
    expect(computeInputHash({ ...ORANGE_CONFIG, neutralTint: 0.5 })).not.toBe(computeInputHash(ORANGE_CONFIG));
  });
});

describe('the focus colour (--interactive-accent)', () => {
  const SEEDS = ['#FF4A2C', '#FF5100', '#2F6F5E', '#FFD60A', '#1D4ED8', '#7C3AED', '#2f3a40', '#3d3a35', '#808080', '#0B1F3A', '#e8e4dc'];
  const GROUNDS = ['--backgrounds-primary', '--backgrounds-secondary', '--interactive-bg-raised'];

  it('states --interactive-accent in every mode and never the focus colour itself', () => {
    const r = generateTheme(ORANGE_CONFIG);
    for (const map of [r.createThemeOptions.tokens, r.createThemeOptions.modes.dim, r.createThemeOptions.modes.dark]) {
      expect(map['--interactive-accent']).toMatch(/^#[0-9a-f]{6}$/);
      expect(map['--interactive-border-focus']).toBeUndefined();
    }
    expect(r.css.theme).toContain('--interactive-accent:');
    expect(r.css.theme).not.toContain('--interactive-border-focus:');
    expect(r.customTheme.css).toContain('--interactive-accent:');
  });

  it('derives a second accent clearly apart in hue when none is given', () => {
    for (const accent of SEEDS) {
      const r = generateTheme({ ...ORANGE_CONFIG, accents: [accent] });
      const a = hexToOklch(accent);
      const s = r.primitives.secondary![500].oklch;
      expect(s.c, accent).toBeGreaterThanOrEqual(0.06);
      if (a.c >= 0.04) {
        const d = Math.abs(((s.h - a.h + 540) % 360) - 180);
        expect(d, `${accent}: hue ${a.h.toFixed(0)} vs ${s.h.toFixed(0)}`).toBeGreaterThanOrEqual(90);
      }
      // and out of the error red's way
      const e = Math.abs(((s.h - 27 + 540) % 360) - 180);
      expect(e, accent).toBeGreaterThanOrEqual(30);
    }
  });

  it('uses the second accent when one is given', () => {
    const r = generateTheme(DUAL_CONFIG);
    expect(r.semanticMap['interactive-accent'].light).toMatch(/^secondary\./);
    expect(r.report).toContain('from the second accent');
  });

  it('clears 3:1 as a focus outline on the card, the ground and a raised control in every mode', () => {
    for (const accents of [...SEEDS.map((a) => [a]), ['#FF4A2C', '#0F3D3E'], ['#FF4A2C', '#fff5a0']]) {
      const r = generateTheme({ ...ORANGE_CONFIG, accents });
      for (const [mode, map] of Object.entries(resolved(r))) {
        for (const ground of GROUNDS) {
          const ratio = checkContrast(map['--interactive-border-focus'], map[ground]);
          expect(ratio, `${accents.join(',')} ${mode} focus on ${ground}`).toBeGreaterThanOrEqual(3);
        }
      }
      expect(r.report, accents.join(',')).toContain('## Focus');
    }
  });

  it('models the focus colour the way styles.css derives it from the accent', () => {
    const r = generateTheme(ORANGE_CONFIG);
    const accent = r.semanticMap['interactive-accent'].light;
    expect(r.semanticMap['interactive-border-focus']).toMatchObject({
      light: accent,
      dim: `${accent}*85+black*15`,
      dark: `${accent}*60+white*40`,
      follows: 'interactive-accent',
      minContrast: 3,
    });
    expect(contrastGrounds(r.semanticMap['interactive-border-focus'])).toEqual(['backgrounds-primary', 'backgrounds-secondary', 'interactive-bg-raised']);
  });
});

describe('status colours', () => {
  // A spread of seeds: vivid, mid, dark and greyish, near-grey, and accents
  // sitting right on a status hue.
  const SEEDS = [
    '#FF4A2C', '#FF5100', '#2F6F5E', '#FFD60A', '#1D4ED8', '#7C3AED', '#16a34a', '#d97706',
    '#2f3a40', '#3d3a35', '#1f2d3d', '#4a4458', '#2b3a2e', '#3a2f2f', '#808080', '#111111', '#0B1F3A',
  ];
  const STATUS = ['destructive', 'cautionary', 'positive', 'informative'] as const;
  const hue = (hex: string) => hexToOklch(hex).h;
  const apart = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

  it('keeps the four status text colours distinct hues in every mode, whatever the accent', () => {
    for (const accent of SEEDS) {
      const r = generateTheme({ ...ORANGE_CONFIG, accents: [accent] });
      for (const [mode, map] of Object.entries(resolved(r))) {
        const fgs = STATUS.map((s) => map[`--${s}-fg`]);
        expect(new Set(fgs).size, `${accent} ${mode} ${fgs.join(' ')}`).toBe(4);
        for (let i = 0; i < STATUS.length; i++) {
          expect(hexToOklch(fgs[i]).c, `${accent} ${mode} ${STATUS[i]} chroma`).toBeGreaterThanOrEqual(0.03);
          for (let j = i + 1; j < STATUS.length; j++) {
            expect(apart(hue(fgs[i]), hue(fgs[j])), `${accent} ${mode} ${STATUS[i]} vs ${STATUS[j]}`).toBeGreaterThanOrEqual(30);
          }
        }
      }
    }
  });

  it('keeps error and warning at least 44 degrees apart', () => {
    for (const accent of SEEDS) {
      const p = generateTheme({ ...ORANGE_CONFIG, accents: [accent] }).primitives;
      expect(apart(p.error![500].oklch.h, p.warning![500].oklch.h), accent).toBeGreaterThanOrEqual(43.5);
    }
  });

  it('still meets the text floor on its tints', () => {
    for (const accent of SEEDS) {
      const r = generateTheme({ ...ORANGE_CONFIG, accents: [accent] });
      for (const [mode, map] of Object.entries(resolved(r))) {
        for (const s of STATUS) {
          const ground = s === 'destructive' || s === 'positive' ? `--${s}-bg-alt` : `--${s}-bg`;
          expect(checkContrast(map[`--${s}-fg`], map[ground]), `${accent} ${mode} ${s}`).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });
});
