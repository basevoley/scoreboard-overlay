import { useEffect, useState } from 'react';
import type { OverlaySetup } from '../../types/config';
import { applyTheme } from '../../theme/tokens';
import { isChristmasActive } from './season';
import { resolveTheme } from './christmasTheme';

/** How often a long-running page re-checks the calendar (it also re-checks when it becomes visible). */
const RECHECK_INTERVAL_MS = 60 * 60 * 1000;

/** The current date, refreshed so a page left open across midnight notices the new day. */
function useToday(): Date {
  const [today, setToday] = useState(() => new Date());

  useEffect(() => {
    const refresh = () =>
      setToday(prev => {
        const now = new Date();
        return prev.toDateString() === now.toDateString() ? prev : now;
      });
    const timer = setInterval(refresh, RECHECK_INTERVAL_MS);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return today;
}

interface Options {
  /** Follow the calendar only: ignore the operator's mode and work without a setup (spectator page). */
  dateOnly?: boolean;
}

/**
 * Owns the document theme: applies the operator's theme, layered with the Christmas palette
 * while the season is active, and mirrors the state in `data-season` on <html> for the CSS layer.
 *
 * Without a setup (and without `dateOnly`) it does nothing, so the page keeps its defaults
 * until the operator's choice is known instead of flashing the wrong look.
 *
 * @returns whether the Christmas look is active
 */
export function useSeasonTheme(setup: OverlaySetup | null, { dateOnly = false }: Options = {}): boolean {
  const today = useToday();
  const active = isChristmasActive(dateOnly ? 'auto' : setup?.season?.mode, today);
  const ready = setup !== null || dateOnly;
  const theme = setup?.theme;

  useEffect(() => {
    if (!ready) return;
    applyTheme(resolveTheme(theme, active));
    if (active) document.documentElement.dataset.season = 'christmas';
    else delete document.documentElement.dataset.season;
  }, [ready, theme, active]);

  return active;
}
