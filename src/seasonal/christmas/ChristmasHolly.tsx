import { useIsChristmas } from './useIsChristmas';

/**
 * A holly sprig tucked into the top-left corner of the card it is placed in (christmas.css draws it
 * from assets/holly.svg). Out of the layout flow, so it never shifts the panel's content; renders
 * nothing outside the Christmas season. The parent card must be positioned (the card kit already is).
 */
export default function ChristmasHolly() {
  const active = useIsChristmas();
  return active ? <span data-ov="holly" aria-hidden="true" /> : null;
}
