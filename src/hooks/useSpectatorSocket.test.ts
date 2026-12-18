import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { initialOverlaySetup } from '../mockData';
import { CHRISTMAS_THEME } from '../seasonal/christmas/christmasTheme';

const handlers: Record<string, (data: unknown) => void> = {};
const fakeSocket = {
  on: (event: string, fn: (data: unknown) => void) => { handlers[event] = fn; },
  emit: vi.fn(),
  disconnect: vi.fn(),
};
vi.mock('socket.io-client', () => ({ default: () => fakeSocket }));

import { useSpectatorSocket } from './useSpectatorSocket';

const XMAS_BG = CHRISTMAS_THEME.colors!.background!;
const XMAS_PRIMARY = CHRISTMAS_THEME.colors!.primary!;
const root = () => document.documentElement;

describe('useSpectatorSocket theme and season', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 17, 12)); // inside the Christmas window
    Object.keys(handlers).forEach(k => delete handlers[k]);
    root().removeAttribute('style');
    delete root().dataset.season;
    window.history.pushState({}, '', '/live.html?key=abc');
  });

  afterEach(() => vi.useRealTimers());

  it('is festive before the socket delivers anything', () => {
    renderHook(() => useSpectatorSocket());
    expect(root().dataset.season).toBe('christmas');
    expect(root().style.getPropertyValue('--ov-bg')).toBe(XMAS_BG);
  });

  it('ignores the operator toggle (date only)', () => {
    renderHook(() => useSpectatorSocket());
    act(() => handlers['connect'](undefined));
    act(() => handlers['handshake-response']({
      matchDetails: {}, matchData: {},
      overlaySetup: { ...initialOverlaySetup, season: { mode: 'off' } },
    }));
    expect(root().dataset.season).toBe('christmas');
  });

  it('layers the operator theme from the handshake and from later overlaySetup events', () => {
    renderHook(() => useSpectatorSocket());
    act(() => handlers['connect'](undefined));
    act(() => handlers['handshake-response']({
      matchDetails: {}, matchData: {},
      overlaySetup: { ...initialOverlaySetup, theme: { colors: { primary: '#123456' } } },
    }));
    expect(root().style.getPropertyValue('--ov-primary')).toBe('#123456');

    act(() => handlers['overlaySetup']({ ...initialOverlaySetup, theme: { colors: { accent: '#abcdef' } } }));
    expect(root().style.getPropertyValue('--ov-accent')).toBe('#abcdef');
    // The new setup no longer customises primary, so the Christmas colour is back.
    expect(root().style.getPropertyValue('--ov-primary')).toBe(XMAS_PRIMARY);
  });

  it('works with a handshake that carries no overlaySetup', () => {
    renderHook(() => useSpectatorSocket());
    act(() => handlers['connect'](undefined));
    act(() => handlers['handshake-response']({ matchDetails: {}, matchData: {} }));
    expect(root().dataset.season).toBe('christmas');
  });

  it('is plain outside the window', () => {
    vi.setSystemTime(new Date(2027, 6, 15));
    renderHook(() => useSpectatorSocket());
    expect(root().dataset.season).toBeUndefined();
  });
});
