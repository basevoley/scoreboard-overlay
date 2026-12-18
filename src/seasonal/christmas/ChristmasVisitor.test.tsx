import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import ChristmasVisitor from './ChristmasVisitor';
import type { MatchEvent } from '../../types/matchData';

const timeout = (timestamp = 1): MatchEvent => ({ timestamp, type: 'timeout', details: { text: 'Timeout', team: 'A' } });
const other = (type: string): MatchEvent => ({ timestamp: 1, type, details: { text: 'x', team: 'A' } });

const setSeason = (on: boolean) => {
  if (on) document.documentElement.dataset.season = 'christmas';
  else delete document.documentElement.dataset.season;
};
const visitor = () => screen.queryByTestId('christmas-visitor');
const isEntered = () => /entered/.test(visitor()?.className ?? '');
const advance = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

beforeEach(() => {
  vi.useFakeTimers();
  setSeason(true);
});

afterEach(() => {
  vi.useRealTimers();
  setSeason(false);
});

describe('ChristmasVisitor', () => {
  it('renders nothing without an event', () => {
    render(<ChristmasVisitor matchEvent={null} />);
    expect(visitor()).toBeNull();
  });

  it.each(['referee-call', 'substitution'])('ignores a %s event', (type) => {
    render(<ChristmasVisitor matchEvent={other(type)} />);
    expect(visitor()).toBeNull();
  });

  it('renders nothing outside the Christmas season', () => {
    setSeason(false);
    render(<ChristmasVisitor matchEvent={timeout()} />);
    expect(visitor()).toBeNull();
  });

  it('appears on a timeout, slides in, then slides out and unmounts', () => {
    render(<ChristmasVisitor matchEvent={timeout()} />);
    expect(visitor()).not.toBeNull();
    expect(isEntered()).toBe(false); // painted off-screen first so the transition runs

    advance(60);
    expect(isEntered()).toBe(true);

    advance(5000);
    expect(visitor()).not.toBeNull(); // still sliding out
    expect(isEntered()).toBe(false);

    advance(700);
    expect(visitor()).toBeNull();
  });

  it('is decorative: hidden from assistive tech and not interactive', () => {
    render(<ChristmasVisitor matchEvent={timeout()} />);
    expect(visitor()).toHaveAttribute('aria-hidden', 'true');
  });

  it('a new timeout restarts the stay instead of leaving early', () => {
    const { rerender } = render(<ChristmasVisitor matchEvent={timeout(1)} />);
    advance(4000);

    rerender(<ChristmasVisitor matchEvent={timeout(2)} />);
    advance(4000); // 8 s after the first event, 4 s after the second
    expect(visitor()).not.toBeNull();
    expect(isEntered()).toBe(true);

    advance(1000 + 700);
    expect(visitor()).toBeNull();
  });

  it('an unrelated event while up neither strands it nor cuts the stay short', () => {
    const { rerender } = render(<ChristmasVisitor matchEvent={timeout(1)} />);
    advance(60);
    rerender(<ChristmasVisitor matchEvent={other('referee-call')} />);

    advance(4000); // 4.06 s in: still its normal stay
    expect(visitor()).not.toBeNull();
    expect(isEntered()).toBe(true);

    advance(1700); // past the 5.7 s mark: it leaves on schedule
    expect(visitor()).toBeNull();
  });

  it('a timeout after it has left brings it back', () => {
    const { rerender } = render(<ChristmasVisitor matchEvent={timeout(1)} />);
    advance(6000);
    expect(visitor()).toBeNull();

    rerender(<ChristmasVisitor matchEvent={timeout(2)} />);
    expect(visitor()).not.toBeNull();
  });

  it('disappears when the season ends while it is up', async () => {
    render(<ChristmasVisitor matchEvent={timeout()} />);
    advance(60);
    await act(async () => { setSeason(false); await Promise.resolve(); });
    expect(visitor()).toBeNull();
  });
});

describe('who visits and from where', () => {
  const kindAndSide = () => [visitor()?.getAttribute('data-kind'), visitor()?.getAttribute('data-side')];
  // first number: the kind roll, second: the side roll (see pickVisit)
  const rolls = (...values: number[]) => {
    let i = 0;
    return () => values[i++ % values.length];
  };

  it('shows the rolled kind and side, mirrored art class for the right edge', () => {
    render(<ChristmasVisitor matchEvent={timeout()} random={rolls(0.6, 0.9)} />);
    advance(60);
    expect(kindAndSide()).toEqual(['santa', 'right']);
    expect(visitor()?.className).toMatch(/right/);
  });

  it('keeps the same visitor when a new timeout restarts the stay', () => {
    const { rerender } = render(<ChristmasVisitor matchEvent={timeout(1)} random={rolls(0.6, 0.9, 0.9, 0.1)} />);
    advance(60);
    rerender(<ChristmasVisitor matchEvent={timeout(2)} random={rolls(0.6, 0.9, 0.9, 0.1)} />);
    advance(60);
    expect(kindAndSide()).toEqual(['santa', 'right']);
  });

  it('rolls a different kind for the next visit', () => {
    const random = rolls(0.0, 0.1, 0.0, 0.1);
    const { rerender } = render(<ChristmasVisitor matchEvent={timeout(1)} random={random} />);
    advance(60);
    expect(kindAndSide()[0]).toBe('reindeer');
    advance(5800); // it leaves
    rerender(<ChristmasVisitor matchEvent={timeout(2)} random={random} />);
    advance(60);
    expect(kindAndSide()[0]).not.toBe('reindeer');
  });
});

