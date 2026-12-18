import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import type { OverlaySetup } from '../types/config';
import { initialOverlaySetup } from '../mockData';
import { CHRISTMAS_THEME } from '../seasonal/christmas/christmasTheme';

const handlers: Record<string, (data: unknown) => void> = {};
const fakeSocket = {
  on: (event: string, fn: (data: unknown) => void) => { handlers[event] = fn; },
  emit: vi.fn(),
  disconnect: vi.fn(),
};
vi.mock('socket.io-client', () => ({ default: () => fakeSocket }));

import { useSocket } from './useSocket';

const XMAS_BG = CHRISTMAS_THEME.colors!.background!;
const root = () => document.documentElement;

const connect = (setup: OverlaySetup) => {
  act(() => handlers['connect'](undefined));
  act(() => handlers['handshake-response']({
    matchDetails: {}, matchData: {}, runtimeConfig: {}, overlaySetup: setup,
  }));
};

describe('useSocket theme and season', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 17, 12)); // inside the Christmas window
    Object.keys(handlers).forEach(k => delete handlers[k]);
    root().removeAttribute('style');
    delete root().dataset.season;
    window.history.pushState({}, '', '/?key=abc');
  });

  afterEach(() => vi.useRealTimers());

  it('applies the Christmas look from the handshake (auto, in season)', () => {
    renderHook(() => useSocket());
    connect({ ...initialOverlaySetup, theme: {}, season: { mode: 'auto' } });
    expect(root().dataset.season).toBe('christmas');
    expect(root().style.getPropertyValue('--ov-bg')).toBe(XMAS_BG);
  });

  it('keeps the plain look when the operator forced it off', () => {
    renderHook(() => useSocket());
    connect({ ...initialOverlaySetup, theme: {}, season: { mode: 'off' } });
    expect(root().dataset.season).toBeUndefined();
    expect(root().style.getPropertyValue('--ov-bg')).toBe('');
  });

  it('follows a later overlaySetup event (operator flips the toggle live)', () => {
    renderHook(() => useSocket());
    connect({ ...initialOverlaySetup, theme: {}, season: { mode: 'on' } });
    expect(root().dataset.season).toBe('christmas');

    act(() => handlers['overlaySetup']({ ...initialOverlaySetup, theme: {}, season: { mode: 'off' } }));
    expect(root().dataset.season).toBeUndefined();
    expect(root().style.getPropertyValue('--ov-bg')).toBe('');
  });

  it('layers a custom operator colour over the Christmas palette', () => {
    renderHook(() => useSocket());
    connect({ ...initialOverlaySetup, theme: { colors: { primary: '#123456' } }, season: { mode: 'auto' } });
    expect(root().style.getPropertyValue('--ov-primary')).toBe('#123456');
    expect(root().style.getPropertyValue('--ov-bg')).toBe(XMAS_BG);
  });

  it('leaves the theme alone before the handshake', () => {
    renderHook(() => useSocket());
    expect(root().dataset.season).toBeUndefined();
    expect(root().style.getPropertyValue('--ov-bg')).toBe('');
  });

  it('dev mode (no key) previews from the mock setup, auto', () => {
    window.history.pushState({}, '', '/');
    const { result } = renderHook(() => useSocket());
    expect(result.current.connectionStatus).toBe('no-connection');
    expect(root().dataset.season).toBe('christmas');

    act(() => result.current.setOverlaySetup(prev => prev && { ...prev, season: { mode: 'off' } }));
    expect(root().dataset.season).toBeUndefined();
  });
});
