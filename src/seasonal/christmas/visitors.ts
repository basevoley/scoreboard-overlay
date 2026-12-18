export type VisitorKind = 'reindeer' | 'santa' | 'elf';
export type VisitorSide = 'left' | 'right';

export interface Visit {
  kind: VisitorKind;
  side: VisitorSide;
}

/** The reindeer is the classic, so it comes up most often; Santa and the elf share the rest. */
const KIND_WEIGHTS: ReadonlyArray<readonly [VisitorKind, number]> = [
  ['reindeer', 0.5],
  ['santa', 0.25],
  ['elf', 0.25],
];

/**
 * Chooses who peeks in next and from which side. The kind never repeats the previous visit's, so the
 * variety is noticeable; the side is a plain coin flip. `random` is injectable for tests.
 */
export function pickVisit(previous: Visit | null, random: () => number = Math.random): Visit {
  const candidates = KIND_WEIGHTS.filter(([kind]) => kind !== previous?.kind);
  const total = candidates.reduce((sum, [, weight]) => sum + weight, 0);

  let roll = random() * total;
  const kind = (candidates.find(([, weight]) => (roll -= weight) < 0) ?? candidates[candidates.length - 1])[0];

  return { kind, side: random() < 0.5 ? 'left' : 'right' };
}
