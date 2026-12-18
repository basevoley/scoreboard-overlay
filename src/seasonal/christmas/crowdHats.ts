export type CrowdHatKind = 'santa' | 'elf';

/**
 * Which hat the n-th supporter (1-based) of the crowd wears: every third one, alternating Santa and
 * elf, so roughly a third of the crowd is dressed up. It depends only on the position, never on
 * randomness, so a re-render cannot make hats appear or vanish.
 */
export function crowdHatFor(index: number): CrowdHatKind | null {
  if (index % 3 !== 1) return null;
  return Math.floor((index - 1) / 3) % 2 === 0 ? 'santa' : 'elf';
}
