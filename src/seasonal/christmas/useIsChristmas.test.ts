import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useIsChristmas } from './useIsChristmas';

const root = () => document.documentElement;

beforeEach(() => {
  delete root().dataset.season;
});

describe('useIsChristmas', () => {
  it('is false without the attribute', () => {
    const { result } = renderHook(() => useIsChristmas());
    expect(result.current).toBe(false);
  });

  it('is true when the attribute is already set', () => {
    root().dataset.season = 'christmas';
    const { result } = renderHook(() => useIsChristmas());
    expect(result.current).toBe(true);
  });

  it('follows the attribute being set and removed', async () => {
    const { result } = renderHook(() => useIsChristmas());

    act(() => { root().dataset.season = 'christmas'; });
    await waitFor(() => expect(result.current).toBe(true));

    act(() => { delete root().dataset.season; });
    await waitFor(() => expect(result.current).toBe(false));
  });

  it('ignores other values of the attribute', () => {
    root().dataset.season = 'easter';
    const { result } = renderHook(() => useIsChristmas());
    expect(result.current).toBe(false);
  });
});
