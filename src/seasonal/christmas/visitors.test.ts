import { describe, it, expect } from 'vitest';
import { pickVisit, type Visit } from './visitors';

/** A random source that returns the given numbers in order. */
const seq = (...values: number[]) => {
  let i = 0;
  return () => values[i++ % values.length];
};

describe('pickVisit', () => {
  it('picks a kind by weight (reindeer 50%, Santa 25%, elf 25%) when there is no previous visit', () => {
    expect(pickVisit(null, seq(0.0, 0)).kind).toBe('reindeer');
    expect(pickVisit(null, seq(0.49, 0)).kind).toBe('reindeer');
    expect(pickVisit(null, seq(0.6, 0)).kind).toBe('santa');
    expect(pickVisit(null, seq(0.9, 0)).kind).toBe('elf');
  });

  it('picks the side with a coin flip', () => {
    expect(pickVisit(null, seq(0, 0.2)).side).toBe('left');
    expect(pickVisit(null, seq(0, 0.8)).side).toBe('right');
  });

  it('never repeats the previous kind', () => {
    const previous: Visit = { kind: 'reindeer', side: 'left' };
    for (let i = 0; i < 50; i++) {
      expect(pickVisit(previous).kind).not.toBe('reindeer');
    }
    // with the reindeer excluded the draw is Santa or elf, whatever the roll
    expect(pickVisit(previous, seq(0.0, 0)).kind).toBe('santa');
    expect(pickVisit(previous, seq(0.999, 0)).kind).toBe('elf');
  });

  it('can produce every kind and both sides over many draws', () => {
    const seen = new Set<string>();
    let last: Visit | null = null;
    for (let i = 0; i < 300; i++) {
      last = pickVisit(last);
      seen.add(last.kind);
      seen.add(last.side);
    }
    expect([...seen].sort()).toEqual(['elf', 'left', 'reindeer', 'right', 'santa']);
  });
});
