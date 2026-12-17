import { useEffect, useRef, useState } from 'react';
import type { MatchEvent } from '../../types/matchData';
import { useIsChristmas } from './useIsChristmas';
import styles from './ChristmasReindeer.module.css';

/** How long the reindeer stays up: the dropline's 5 s display, so they leave together. */
const VISIBLE_MS = 5000;
/** Time for the slide-out transition to finish before the element is removed. */
const EXIT_MS = 700;
/** Lets the browser paint the hidden state first, so the slide-in transition actually runs. */
const ENTER_DELAY_MS = 50;

interface Props {
  matchEvent: MatchEvent | null;
}

/**
 * A reindeer peeks in from the left edge while a timeout is announced. Purely decorative: it never
 * delays or replaces the dropline, and does nothing outside the Christmas season.
 */
export default function ChristmasReindeer({ matchEvent }: Props) {
  const active = useIsChristmas();
  const [mounted, setMounted] = useState(false);
  const [entered, setEntered] = useState(false);
  // Kept in a ref, not tied to an effect cleanup: an unrelated event arriving mid-stay (a referee
  // call, say) re-runs the effect below and must not cancel the exit timers and strand the reindeer.
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  // Only a (new) timeout starts or restarts the stay.
  useEffect(() => {
    if (!active || matchEvent?.type !== 'timeout') return;

    clearTimers();
    setMounted(true);
    timers.current = [
      setTimeout(() => setEntered(true), ENTER_DELAY_MS),
      setTimeout(() => setEntered(false), VISIBLE_MS),
      setTimeout(() => setMounted(false), VISIBLE_MS + EXIT_MS),
    ];
  }, [matchEvent, active]);

  // Leaving the season mid-stay removes it at once.
  useEffect(() => {
    if (active) return;
    clearTimers();
    setMounted(false);
    setEntered(false);
  }, [active]);

  useEffect(() => clearTimers, []);

  if (!active || !mounted) return null;

  return (
    <div
      data-testid="christmas-reindeer"
      aria-hidden="true"
      className={`${styles.reindeer} ${entered ? styles.entered : ''}`}
    >
      <svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg">
        {/* antlers */}
        <g fill="none" stroke="#6b4423" strokeWidth="5" strokeLinecap="round">
          <path d="M44 38 C38 20 30 12 22 8 M38 24 C30 24 24 22 20 18" />
          <path d="M70 36 C72 18 80 10 90 6 M76 22 C84 22 90 20 94 16" />
        </g>
        {/* ears */}
        <ellipse cx="34" cy="52" rx="9" ry="14" fill="#a0663a" transform="rotate(-25 34 52)" />
        <ellipse cx="82" cy="50" rx="9" ry="14" fill="#a0663a" transform="rotate(25 82 50)" />
        {/* head and muzzle */}
        <ellipse cx="58" cy="82" rx="40" ry="36" fill="#a0663a" />
        <ellipse cx="88" cy="98" rx="24" ry="18" fill="#c98f5b" />
        {/* red nose */}
        <circle cx="108" cy="96" r="10" fill="#ff4d4d" opacity="0.35" />
        <circle cx="108" cy="96" r="7.5" fill="#d62828" />
        <circle cx="105.5" cy="93.5" r="2.2" fill="#ff9a9a" />
        {/* eye */}
        <circle cx="72" cy="76" r="5" fill="#2b1a0e" />
        <circle cx="73.5" cy="74" r="1.6" fill="#fdfaf3" />
      </svg>
    </div>
  );
}
