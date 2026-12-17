import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSeasonTheme } from './useSeasonTheme';
import { CHRISTMAS_THEME } from './christmasTheme';
import { initialOverlaySetup } from '../../mockData';
import type { OverlaySetup, SeasonMode, ThemeTokens } from '../../types/config';

const XMAS_BG = CHRISTMAS_THEME.colors!.background!;

const root = () => document.documentElement;
const cssVar = (name: string) => root().style.getPropertyValue(name);
const season = () => root().dataset.season;

const setup = (theme: ThemeTokens = {}, mode?: SeasonMode): OverlaySetup => ({
  ...initialOverlaySetup,
  theme,
  season: mode ? { mode } : undefined,
});

const DECEMBER = new Date(2026, 11, 17, 12);
const JULY = new Date(2027, 6, 15, 12);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  vi.setSystemTime(DECEMBER);
  root().removeAttribute('style');
  delete root().dataset.season;
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useSeasonTheme — overlay (operator mode honoured)', () => {
  it('does nothing until a setup is known', () => {
    renderHook(() => useSeasonTheme(null));
    expect(season()).toBeUndefined();
    expect(cssVar('--ov-bg')).toBe('');
  });

  it('auto in December applies the Christmas palette and marks <html>', () => {
    const { result } = renderHook(() => useSeasonTheme(setup({}, 'auto')));
    expect(result.current).toBe(true);
    expect(season()).toBe('christmas');
    expect(cssVar('--ov-bg')).toBe(XMAS_BG);
  });

  it('a setup without season (older tracker) behaves as auto', () => {
    renderHook(() => useSeasonTheme(setup({})));
    expect(season()).toBe('christmas');
  });

  it('auto outside the window leaves the default look', () => {
    vi.setSystemTime(JULY);
    const { result } = renderHook(() => useSeasonTheme(setup({}, 'auto')));
    expect(result.current).toBe(false);
    expect(season()).toBeUndefined();
    expect(cssVar('--ov-bg')).toBe(''); // nothing inline: theme.css defaults apply
  });

  it('off wins over the calendar', () => {
    const { result } = renderHook(() => useSeasonTheme(setup({}, 'off')));
    expect(result.current).toBe(false);
    expect(season()).toBeUndefined();
    expect(cssVar('--ov-bg')).toBe('');
  });

  it('on wins over the calendar', () => {
    vi.setSystemTime(JULY);
    renderHook(() => useSeasonTheme(setup({}, 'on')));
    expect(season()).toBe('christmas');
    expect(cssVar('--ov-bg')).toBe(XMAS_BG);
  });

  it('an operator colour survives; the other tokens turn Christmas', () => {
    renderHook(() => useSeasonTheme(setup({ colors: { primary: '#123456' } }, 'auto')));
    expect(cssVar('--ov-primary')).toBe('#123456');
    expect(cssVar('--ov-bg')).toBe(XMAS_BG);
  });

  it('switching the mode flips the look both ways and clears it completely', () => {
    const { rerender } = renderHook(({ s }) => useSeasonTheme(s), { initialProps: { s: setup({}, 'on') } });
    expect(season()).toBe('christmas');

    rerender({ s: setup({}, 'off') });
    expect(season()).toBeUndefined();
    expect(root().getAttribute('style') ?? '').toBe('');

    rerender({ s: setup({}, 'on') });
    expect(season()).toBe('christmas');
    expect(cssVar('--ov-bg')).toBe(XMAS_BG);
  });

  it('a theme reset to {} drops a previously customised colour', () => {
    const { rerender } = renderHook(({ s }) => useSeasonTheme(s), {
      initialProps: { s: setup({ colors: { primary: '#123456' } }, 'off') },
    });
    expect(cssVar('--ov-primary')).toBe('#123456');

    rerender({ s: setup({}, 'off') });
    expect(cssVar('--ov-primary')).toBe('');
  });
});

describe('useSeasonTheme — spectator (dateOnly)', () => {
  it('is festive before any setup arrives', () => {
    renderHook(() => useSeasonTheme(null, { dateOnly: true }));
    expect(season()).toBe('christmas');
    expect(cssVar('--ov-bg')).toBe(XMAS_BG);
  });

  it('ignores the operator mode', () => {
    renderHook(() => useSeasonTheme(setup({}, 'off'), { dateOnly: true }));
    expect(season()).toBe('christmas');
  });

  it('stays plain outside the window even if the operator forced it on', () => {
    vi.setSystemTime(JULY);
    renderHook(() => useSeasonTheme(setup({}, 'on'), { dateOnly: true }));
    expect(season()).toBeUndefined();
  });

  it('still layers the operator theme', () => {
    renderHook(() => useSeasonTheme(setup({ colors: { accent: '#abcdef' } }), { dateOnly: true }));
    expect(cssVar('--ov-accent')).toBe('#abcdef');
    expect(cssVar('--ov-bg')).toBe(XMAS_BG);
  });
});

describe('useSeasonTheme — a page left open across midnight', () => {
  it('turns on at Dec 1 when the tab becomes visible again', () => {
    vi.setSystemTime(new Date(2026, 10, 30, 23, 59));
    renderHook(() => useSeasonTheme(setup({}, 'auto')));
    expect(season()).toBeUndefined();

    vi.setSystemTime(new Date(2026, 11, 1, 0, 1));
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(season()).toBe('christmas');
  });

  it('turns off after Jan 6 by the periodic re-check', () => {
    vi.setSystemTime(new Date(2027, 0, 6, 23, 59));
    renderHook(() => useSeasonTheme(setup({}, 'auto')));
    expect(season()).toBe('christmas');

    vi.setSystemTime(new Date(2027, 0, 7, 0, 1));
    act(() => { vi.advanceTimersByTime(60 * 60 * 1000); });
    expect(season()).toBeUndefined();
  });

  it('stops listening after unmount', () => {
    const remove = vi.spyOn(document, 'removeEventListener');
    const { unmount } = renderHook(() => useSeasonTheme(setup({}, 'auto')));
    unmount();
    expect(remove).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
  });
});
