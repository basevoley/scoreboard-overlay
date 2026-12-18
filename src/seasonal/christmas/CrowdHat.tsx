import type { CrowdHatKind } from './crowdHats';

interface Props {
  kind: CrowdHatKind;
  /** Centre and radius of the head the hat sits on, in the crowd SVG's units. */
  cx: number;
  cy: number;
  r: number;
}

// Hats are drawn for a head of this radius and scaled to the real one.
const DRAWN_HEAD_RADIUS = 17;
const SNOW = '#fdfaf3';

/** A Santa or elf hat for one crowd supporter. Rendered inside the supporter's jumping group. */
export default function CrowdHat({ kind, cx, cy, r }: Props) {
  const scale = r / DRAWN_HEAD_RADIUS;
  return (
    <g data-ov="crowd-hat" data-kind={kind} transform={`translate(${cx} ${cy - r * 0.6}) rotate(-12) scale(${scale})`} aria-hidden="true">
      {kind === 'santa' ? (
        <>
          <path d="M-19 2 C-18 -18 -4 -32 16 -30 C12 -20 16 -8 20 2Z" fill="#d62828" />
          <circle cx="16" cy="-30" r="6" fill={SNOW} />
          <rect x="-22" y="-3" width="44" height="10" rx="5" fill={SNOW} />
        </>
      ) : (
        <>
          <path d="M-18 2 C-16 -20 -2 -36 12 -48 C14 -34 16 -16 19 2Z" fill="#2e8b57" />
          <path d="M-17.4 -4 L18 -4 L18.8 2 L-18 2Z" fill="#d62828" />
          <rect x="-20" y="0" width="40" height="7" rx="3.5" fill="#f2c94c" />
          <circle cx="12" cy="-49" r="4.5" fill="#f2c94c" />
        </>
      )}
    </g>
  );
}
