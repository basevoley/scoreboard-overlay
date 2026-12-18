import type { ComponentType } from 'react';
import type { VisitorKind } from './visitors';

/**
 * The heads that peek in during a timeout. All three share one 120x140 box and face right (the
 * face/nose on the right-hand side), so the slide animation and the mirroring for the right edge
 * work the same for every one of them.
 */

function Reindeer() {
  return (
    <>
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
    </>
  );
}

function Santa() {
  return (
    <>
      {/* face */}
      <ellipse cx="58" cy="84" rx="38" ry="34" fill="#f5cba7" />
      <circle cx="84" cy="94" r="7" fill="#e8907e" />
      <circle cx="78" cy="98" r="9" fill="#ee8a8a" opacity="0.45" />
      {/* eye and brow */}
      <circle cx="74" cy="78" r="4.5" fill="#2b1a0e" />
      <circle cx="75.5" cy="76" r="1.5" fill="#fdfaf3" />
      <path d="M66 69 Q74 64 82 69" fill="none" stroke="#fdfaf3" strokeWidth="4" strokeLinecap="round" />
      {/* beard and moustache */}
      <path d="M22 88 C20 124 44 138 62 138 C84 138 100 122 96 100 C86 108 70 104 58 106 C44 104 30 106 22 88Z" fill="#fdfaf3" stroke="#d9d4c7" strokeWidth="1.5" />
      <path d="M52 100 C62 92 88 92 98 102 C88 112 62 110 52 100Z" fill="#fdfaf3" stroke="#d9d4c7" strokeWidth="1.5" />
      <circle cx="84" cy="94" r="7" fill="#e8907e" />
      {/* hat */}
      <path d="M18 62 C18 30 44 10 72 14 C60 24 66 42 86 62Z" fill="#d62828" />
      <circle cx="74" cy="12" r="9" fill="#fdfaf3" />
      <rect x="12" y="54" width="82" height="16" rx="8" fill="#fdfaf3" stroke="#d9d4c7" strokeWidth="1.5" />
    </>
  );
}

function Elf() {
  return (
    <>
      {/* pointed ears */}
      <path d="M26 82 L2 62 L30 70Z" fill="#f0bd96" stroke="#d99a6c" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M88 80 L112 62 L88 70Z" fill="#f0bd96" stroke="#d99a6c" strokeWidth="1.5" strokeLinejoin="round" />
      {/* face */}
      <ellipse cx="58" cy="88" rx="36" ry="34" fill="#f5cba7" />
      <circle cx="82" cy="98" r="9" fill="#ee8a8a" opacity="0.5" />
      <circle cx="94" cy="92" r="5" fill="#e8907e" />
      {/* eye and smile */}
      <circle cx="72" cy="82" r="4.5" fill="#2b1a0e" />
      <circle cx="73.5" cy="80" r="1.5" fill="#fdfaf3" />
      <path d="M66 108 Q80 118 94 106" fill="none" stroke="#8f3b2b" strokeWidth="3" strokeLinecap="round" />
      {/* hat with a bell */}
      <path d="M22 66 C22 40 40 24 62 20 C74 16 90 8 108 18 C94 20 90 28 88 40 C88 50 90 58 92 66Z" fill="#2e8b57" />
      <circle cx="108" cy="18" r="6" fill="#f2c94c" stroke="#a8841a" strokeWidth="1.5" />
      <rect x="16" y="58" width="82" height="14" rx="7" fill="#d62828" />
      <path d="M26 62 L34 62 M46 62 L54 62 M66 62 L74 62 M86 62 L94 62" stroke="#fdfaf3" strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

const ART: Record<VisitorKind, ComponentType> = { reindeer: Reindeer, santa: Santa, elf: Elf };

export default function VisitorArt({ kind }: { kind: VisitorKind }) {
  const Art = ART[kind];
  return (
    <svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg">
      <Art />
    </svg>
  );
}
