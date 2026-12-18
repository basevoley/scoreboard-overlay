import { describe, it, expect } from 'vitest';
import { CHRISTMAS_THEME, resolveTheme } from './christmasTheme';
import type { ThemeTokens } from '../../types/config';

const XMAS = CHRISTMAS_THEME.colors!;

describe('resolveTheme — inactive', () => {
  it('returns the operator theme unchanged', () => {
    const operator: ThemeTokens = { colors: { primary: '#123456' }, font: 'Verdana, sans-serif' };
    expect(resolveTheme(operator, false)).toEqual(operator);
  });

  it('returns an empty theme when the operator has none', () => {
    expect(resolveTheme(undefined, false)).toEqual({});
  });
});

describe('resolveTheme — active', () => {
  it('uses the whole Christmas theme when the operator set nothing', () => {
    expect(resolveTheme({}, true)).toEqual(CHRISTMAS_THEME);
    expect(resolveTheme(undefined, true)).toEqual(CHRISTMAS_THEME);
  });

  it('keeps an operator colour and fills the rest', () => {
    const resolved = resolveTheme({ colors: { primary: '#123456' } }, true);
    expect(resolved.colors).toEqual({ ...XMAS, primary: '#123456' });
  });

  it('keeps every colour when the operator customised all of them', () => {
    const all = {
      background: '#000001', text: '#000002', secondary: '#000003',
      primary: '#000004', accent: '#000005', serving: '#000006',
    };
    expect(resolveTheme({ colors: all }, true).colors).toEqual(all);
  });

  it('keeps the operator font, otherwise uses the Christmas one', () => {
    expect(resolveTheme({ font: 'Impact, sans-serif' }, true).font).toBe('Impact, sans-serif');
    expect(resolveTheme({}, true).font).toBe(CHRISTMAS_THEME.font);
  });

  it('passes radius and animation through untouched', () => {
    const resolved = resolveTheme({ radius: '2px', animation: '1s' }, true);
    expect(resolved.radius).toBe('2px');
    expect(resolved.animation).toBe('1s');
  });

  it('treats an explicitly undefined token as unset', () => {
    const resolved = resolveTheme({ colors: { primary: undefined }, font: undefined }, true);
    expect(resolved.colors?.primary).toBe(XMAS.primary);
    expect(resolved.font).toBe(CHRISTMAS_THEME.font);
  });

  it('does not mutate its input or the Christmas theme', () => {
    const operator: ThemeTokens = { colors: { primary: '#123456' } };
    const operatorBefore = JSON.stringify(operator);
    const christmasBefore = JSON.stringify(CHRISTMAS_THEME);

    resolveTheme(operator, true);

    expect(JSON.stringify(operator)).toBe(operatorBefore);
    expect(JSON.stringify(CHRISTMAS_THEME)).toBe(christmasBefore);
  });
});

describe('CHRISTMAS_THEME', () => {
  it('defines all six colour tokens', () => {
    expect(Object.keys(XMAS).sort()).toEqual(
      ['accent', 'background', 'primary', 'secondary', 'serving', 'text'],
    );
  });

  // WCAG 2.x relative luminance and contrast ratio.
  const luminance = (hex: string): number => {
    const channel = (start: number) => {
      const c = parseInt(hex.slice(start, start + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
  };
  const contrast = (a: string, b: string): number => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };

  it.each(['text', 'secondary', 'accent'] as const)(
    'keeps %s readable on the background (contrast >= 4.5)',
    (token) => {
      expect(contrast(XMAS[token]!, XMAS.background!)).toBeGreaterThanOrEqual(4.5);
    },
  );
});
