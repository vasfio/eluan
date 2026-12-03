import { describe, it, expect } from 'vitest';
import { buildSemanticMap, contrastGrounds, dimRef, modeRef, withDimRefs } from './semanticMap.js';

describe('dimRef', () => {
  it('moves one step deeper on the same ramp', () => {
    expect(dimRef('neutral.50')).toBe('neutral.100');
    expect(dimRef('primary.500')).toBe('primary.600');
    expect(dimRef('error.900')).toBe('error.950');
  });

  it('leaves 950, white, black and a mix where they are', () => {
    expect(dimRef('neutral.950')).toBe('neutral.950');
    expect(dimRef('white')).toBe('white');
    expect(dimRef('black')).toBe('black');
    expect(dimRef('neutral.600/700@65')).toBe('neutral.600/700@65');
  });
});

describe('modeRef', () => {
  it('prefers an explicit dim ref', () => {
    const entry = { light: 'neutral.50', dark: 'neutral.800', dim: 'neutral.200', role: 'bg' } as const;

    expect(modeRef(entry, 'dim')).toBe('neutral.200');
    expect(modeRef(entry, 'light')).toBe('neutral.50');
    expect(modeRef(entry, 'dark')).toBe('neutral.800');
  });

  it('derives dim from light when none is set', () => {
    expect(modeRef({ light: 'primary.500', dark: 'primary.400', role: 'bg' }, 'dim')).toBe('primary.600');
  });
});

describe('contrastGrounds', () => {
  it('lists one, several or no grounds', () => {
    expect(contrastGrounds({ light: 'neutral.950', dark: 'neutral.50', role: 'fg', contrastAgainst: 'bg' })).toEqual(['bg']);
    expect(contrastGrounds({ light: 'neutral.950', dark: 'neutral.50', role: 'fg', contrastAgainst: ['bg', 'bg-alt'] })).toEqual(['bg', 'bg-alt']);
    expect(contrastGrounds({ light: 'neutral.50', dark: 'neutral.800', role: 'bg' })).toEqual([]);
  });

  it('checks Outline and Ghost text against the card and the ground', () => {
    const map = buildSemanticMap();

    expect(contrastGrounds(map['action-secondary-fg'])).toEqual(['backgrounds-primary', 'backgrounds-secondary']);
    expect(contrastGrounds(map['action-tertiary-fg'])).toEqual(['action-tertiary-bg', 'action-tertiary-bg-alt']);
  });

  it('holds muted text to the text floor on card and ground', () => {
    const map = buildSemanticMap();

    expect(contrastGrounds(map['interactive-fg-alt'])).toEqual(['interactive-bg', 'interactive-bg-alt']);
    expect(map['interactive-fg-alt'].minContrast).toBe(4.5);
    expect(map['interactive-fg-alt'].allowBelowDefault).toBeUndefined();
  });
});

describe('base grey aliases', () => {
  const map = buildSemanticMap();

  it("mirrors the base theme's mode mapping", () => {
    expect(map['backgrounds-primary']).toMatchObject({ light: 'white', dim: 'neutral.50/100@50', dark: 'neutral.900' });
    expect(map['backgrounds-secondary']).toMatchObject({ light: 'neutral.50', dim: 'neutral.100/200@60', dark: 'neutral.950' });
    expect(map['backgrounds-tertiary']).toMatchObject({ light: 'neutral.100', dim: 'neutral.100/200@25', dark: 'neutral.800' });
    expect(map['foregrounds-primary']).toMatchObject({ light: 'neutral.800', dim: 'neutral.900', dark: 'neutral.100' });
    expect(map['foregrounds-tertiary']).toMatchObject({ light: 'neutral.600/700@65', dim: 'neutral.700', dark: 'neutral.400' });
    expect(map['borders-primary']).toMatchObject({ light: 'neutral.100', dark: 'neutral.900/800@50' });
  });

  it('leaves every grey token to the base theme', () => {
    for (const token of ['backgrounds-primary', 'foregrounds-tertiary', 'borders-secondary', 'container-bg', 'interactive-fg-alt', 'action-secondary-fg', 'action-neutral-bg']) {
      expect(map[token].inherit, token).toBe(true);
    }
    for (const token of ['action-primary-bg', 'action-primary-fg', 'destructive-fg', 'positive-bg', 'dataviz-1-main']) {
      expect(map[token].inherit, token).toBeUndefined();
    }
  });

  it('checks the text aliases on the grounds they sit on', () => {
    expect(contrastGrounds(map['foregrounds-primary'])).toEqual(['backgrounds-primary', 'backgrounds-secondary', 'backgrounds-tertiary']);
    expect(contrastGrounds(map['foregrounds-secondary'])).toEqual(['backgrounds-primary', 'backgrounds-secondary']);
    expect(map['foregrounds-quaternary']).toMatchObject({ minContrast: 3.0, allowBelowDefault: true });
    expect(contrastGrounds(map['foregrounds-quinary'])).toEqual([]);
  });
});

describe('action-neutral (the Secondary button)', () => {
  const map = buildSemanticMap();

  it('sits on the same steps as backgrounds-tertiary and -quaternary', () => {
    for (const mode of ['light', 'dim', 'dark'] as const) {
      expect(modeRef(map['action-neutral-bg'], mode), mode).toBe(modeRef(map['backgrounds-tertiary'], mode));
      expect(modeRef(map['action-neutral-bg-hover'], mode), mode).toBe(modeRef(map['backgrounds-quaternary'], mode));
    }
  });

  it('checks its text against the fill and the hover fill', () => {
    expect(contrastGrounds(map['action-neutral-fg'])).toEqual(['action-neutral-bg', 'action-neutral-bg-hover']);
  });
});

describe('buildSemanticMap', () => {
  it('pins a dim ref on every entry: one step deeper for colour, named for greys', () => {
    for (const [token, entry] of Object.entries(buildSemanticMap())) {
      expect(entry.dim, token).toBeDefined();
      if (!entry.inherit && !token.startsWith('action-primary-')) {
        expect(entry.dim, token).toBe(dimRef(entry.light));
      }
    }
  });

  it('keeps the accent as picked in every mode, with white on it down to 3:1', () => {
    const map = buildSemanticMap();

    expect(map['action-primary-bg']).toMatchObject({ light: 'primary.500', dim: 'primary.500', dark: 'primary.500' });
    expect(map['action-primary-bg-hover']).toMatchObject({ light: 'primary.600', dim: 'primary.600', dark: 'primary.600' });
    expect(map['action-primary-fg']).toMatchObject({ light: 'white', dark: 'white', minContrast: 3.0, allowBelowDefault: true });
    expect(map['interactive-bg-selected']).toMatchObject({ light: 'primary.500', dark: 'primary.500', inherit: true });
  });

  it('keeps explicit dim refs when pinning', () => {
    const map = withDimRefs({ bg: { light: 'neutral.50', dark: 'neutral.800', dim: 'neutral.300', role: 'bg' } });

    expect(map.bg.dim).toBe('neutral.300');
  });
});
