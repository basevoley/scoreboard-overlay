import type { SeasonMode } from '../../types/config';

/** Last day of January on which the Christmas look is still shown (Epiphany). */
const LAST_JANUARY_DAY = 6;

/** True from 1 December through 6 January inclusive, by the date's local month and day. */
export function isInChristmasWindow(date: Date): boolean {
  const month = date.getMonth(); // 0 = January
  return month === 11 || (month === 0 && date.getDate() <= LAST_JANUARY_DAY);
}

/**
 * Whether the Christmas look should be shown. `on` and `off` override the calendar; anything
 * else (`auto`, a missing mode from an older tracker, an unknown value) follows the calendar.
 */
export function isChristmasActive(mode: SeasonMode | undefined, now: Date = new Date()): boolean {
  if (mode === 'on') return true;
  if (mode === 'off') return false;
  return isInChristmasWindow(now);
}
