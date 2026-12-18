import { describe, it, expect } from 'vitest';
import { isInChristmasWindow, isChristmasActive } from './season';

// Months are 0-based in the Date constructor: 10 = Nov, 11 = Dec, 0 = Jan.
const nov30 = new Date(2026, 10, 30, 23, 59, 59);
const dec1 = new Date(2026, 11, 1, 0, 0, 0);
const dec25 = new Date(2026, 11, 25, 12);
const dec31 = new Date(2026, 11, 31, 23, 59, 59);
const jan1 = new Date(2027, 0, 1, 0, 0, 0);
const jan6 = new Date(2027, 0, 6, 23, 59, 59);
const jan7 = new Date(2027, 0, 7, 0, 0, 0);
const july = new Date(2027, 6, 15);

describe('isInChristmasWindow', () => {
  it.each([
    ['Dec 1 (first day)', dec1],
    ['Dec 25', dec25],
    ['Dec 31', dec31],
    ['Jan 1 (year rollover)', jan1],
    ['Jan 6 (last day, end of day)', jan6],
  ])('is inside on %s', (_label, date) => {
    expect(isInChristmasWindow(date)).toBe(true);
  });

  it.each([
    ['Nov 30 (end of day)', nov30],
    ['Jan 7 (start of day)', jan7],
    ['mid July', july],
  ])('is outside on %s', (_label, date) => {
    expect(isInChristmasWindow(date)).toBe(false);
  });

  it('works in any year, not only the current one', () => {
    expect(isInChristmasWindow(new Date(2031, 11, 10))).toBe(true);
    expect(isInChristmasWindow(new Date(2031, 2, 10))).toBe(false);
  });
});

describe('isChristmasActive', () => {
  it('auto follows the calendar', () => {
    expect(isChristmasActive('auto', dec25)).toBe(true);
    expect(isChristmasActive('auto', july)).toBe(false);
  });

  it('on forces it active outside the window', () => {
    expect(isChristmasActive('on', july)).toBe(true);
  });

  it('off forces it inactive inside the window', () => {
    expect(isChristmasActive('off', dec25)).toBe(false);
  });

  it('a missing mode (older tracker) behaves as auto', () => {
    expect(isChristmasActive(undefined, dec25)).toBe(true);
    expect(isChristmasActive(undefined, july)).toBe(false);
  });

  it('an unknown mode behaves as auto', () => {
    expect(isChristmasActive('santa' as never, dec25)).toBe(true);
    expect(isChristmasActive('santa' as never, july)).toBe(false);
  });

  it('defaults to the current date', () => {
    expect(typeof isChristmasActive('auto')).toBe('boolean');
  });
});
