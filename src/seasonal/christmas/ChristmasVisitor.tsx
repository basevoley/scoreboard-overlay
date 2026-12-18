import { useEffect, useRef, useState } from 'react';
import type { MatchEvent } from '../../types/matchData';
import { useIsChristmas } from './useIsChristmas';
import styles from './ChristmasVisitor.module.css';
import VisitorArt from './VisitorArt';
import { pickVisit, type Visit } from './visitors';

/** How long the visitor stays up: the dropline's 5 s display, so they leave together. */
const VISIBLE_MS = 5000;
/** Time for the slide-out transition to finish before the element is removed. */
const EXIT_MS = 700;
/** Lets the browser paint the hidden state first, so the slide-in transition actually runs. */
const ENTER_DELAY_MS = 50;

interface Props {
  matchEvent: MatchEvent | null;
  /** Injectable for tests; defaults to Math.random. */
  random?: () => number;
}

/**
 * A reindeer, Santa or an elf peeks in from the left or right edge while a timeout is announced.
 * Who and from where is rolled once per visit (see pickVisit) and kept for the whole stay, even when
 * a new timeout restarts it. Purely decorative: it never delays or replaces the dropline, and does
 * nothing outside the Christmas season.
 */
export default function ChristmasVisitor({ matchEvent, random }: Props) {
  const active = useIsChristmas();
  const [mounted, setMounted] = useState(false);
  const [entered, setEntered] = useState(false);
  // Kept in a ref, not tied to an effect cleanup: an unrelated event arriving mid-stay (a referee
  // call, say) re-runs the effect below and must not cancel the exit timers and strand the reindeer.
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  // The current visitor (null while nobody is up) and the last one, so the next differs in kind.
  const visitRef = useRef<Visit | null>(null);
  const lastVisit = useRef<Visit | null>(null);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  // Only a (new) timeout starts or restarts the stay.
  useEffect(() => {
    if (!active || matchEvent?.type !== 'timeout') return;

    clearTimers();
    if (!visitRef.current) {
      visitRef.current = pickVisit(lastVisit.current, random);
      lastVisit.current = visitRef.current;
    }
    setMounted(true);
    timers.current = [
      setTimeout(() => setEntered(true), ENTER_DELAY_MS),
      setTimeout(() => setEntered(false), VISIBLE_MS),
      setTimeout(() => {
        visitRef.current = null;
        setMounted(false);
      }, VISIBLE_MS + EXIT_MS),
    ];
  }, [matchEvent, active]);

  // Leaving the season mid-stay removes it at once.
  useEffect(() => {
    if (active) return;
    clearTimers();
    visitRef.current = null;
    setMounted(false);
    setEntered(false);
  }, [active]);

  useEffect(() => clearTimers, []);

  const visit = visitRef.current;
  if (!active || !mounted || !visit) return null;

  return (
    <div
      data-testid="christmas-visitor"
      data-kind={visit.kind}
      data-side={visit.side}
      aria-hidden="true"
      className={[styles.visitor, styles[visit.side], entered ? styles.entered : ''].filter(Boolean).join(' ')}
    >
      <VisitorArt kind={visit.kind} />
    </div>
  );
}
