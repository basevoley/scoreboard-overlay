import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import ChristmasReindeer from './ChristmasReindeer';
import type { MatchEvent } from '../../types/matchData';

const timeout = (timestamp = 1): MatchEvent => ({ timestamp, type: 'timeout', details: { text: 'Timeout', team: 'A' } });
const other = (type: string): MatchEvent => ({ timestamp: 1, type, details: { text: 'x', team: 'A' } });

const setSeason = (on: boolean) => {
  if (on) document.documentElement.dataset.season = 'christmas';
  else delete document.documentElement.dataset.season;
};
const reindeer = () => screen.queryByTestId('christmas-reindeer');
const isEntered = () => /entered/.test(reindeer()?.className ?? '');
const advance = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

beforeEach(() => {
  vi.useFakeTimers();
  setSeason(true);
});

afterEach(() => {
  vi.useRealTimers();
  setSeason(false);
});

describe('ChristmasReindeer', () => {
  it('renders nothing without an event', () => {
    render(<ChristmasReindeer matchEvent={null} />);
    expect(reindeer()).toBeNull();
  });

  it.each(['referee-call', 'substitution'])('ignores a %s event', (type) => {
    render(<ChristmasReindeer matchEvent={other(type)} />);
    expect(reindeer()).toBeNull();
  });

  it('renders nothing outside the Christmas season', () => {
    setSeason(false);
    render(<ChristmasReindeer matchEvent={timeout()} />);
    expect(reindeer()).toBeNull();
  });

  it('appears on a timeout, slides in, then slides out and unmounts', () => {
    render(<ChristmasReindeer matchEvent={timeout()} />);
    expect(reindeer()).not.toBeNull();
    expect(isEntered()).toBe(false); // painted off-screen first so the transition runs

    advance(60);
    expect(isEntered()).toBe(true);

    advance(5000);
    expect(reindeer()).not.toBeNull(); // still sliding out
    expect(isEntered()).toBe(false);

    advance(700);
    expect(reindeer()).toBeNull();
  });

  it('is decorative: hidden from assistive tech and not interactive', () => {
    render(<ChristmasReindeer matchEvent={timeout()} />);
    expect(reindeer()).toHaveAttribute('aria-hidden', 'true');
  });

  it('a new timeout restarts the stay instead of leaving early', () => {
    const { rerender } = render(<ChristmasReindeer matchEvent={timeout(1)} />);
    advance(4000);

    rerender(<ChristmasReindeer matchEvent={timeout(2)} />);
    advance(4000); // 8 s after the first event, 4 s after the second
    expect(reindeer()).not.toBeNull();
    expect(isEntered()).toBe(true);

    advance(1000 + 700);
    expect(reindeer()).toBeNull();
  });

  it('an unrelated event while up neither strands it nor cuts the stay short', () => {
    const { rerender } = render(<ChristmasReindeer matchEvent={timeout(1)} />);
    advance(60);
    rerender(<ChristmasReindeer matchEvent={other('referee-call')} />);

    advance(4000); // 4.06 s in: still its normal stay
    expect(reindeer()).not.toBeNull();
    expect(isEntered()).toBe(true);

    advance(1700); // past the 5.7 s mark: it leaves on schedule
    expect(reindeer()).toBeNull();
  });

  it('a timeout after it has left brings it back', () => {
    const { rerender } = render(<ChristmasReindeer matchEvent={timeout(1)} />);
    advance(6000);
    expect(reindeer()).toBeNull();

    rerender(<ChristmasReindeer matchEvent={timeout(2)} />);
    expect(reindeer()).not.toBeNull();
  });

  it('disappears when the season ends while it is up', async () => {
    render(<ChristmasReindeer matchEvent={timeout()} />);
    advance(60);
    await act(async () => { setSeason(false); await Promise.resolve(); });
    expect(reindeer()).toBeNull();
  });
});
