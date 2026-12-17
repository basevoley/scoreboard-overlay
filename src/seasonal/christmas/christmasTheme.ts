import type { ThemeColors, ThemeTokens } from '../../types/config';

/**
 * Christmas palette. Only tokens the operator has not customised are replaced (see resolveTheme).
 * Text on background must keep a contrast ratio of at least 4.5:1 (enforced by a test).
 * The serif stack is system fonts only: the streaming phone may be offline, so no web font.
 */
export const CHRISTMAS_THEME: ThemeTokens = {
  colors: {
    background: '#14452f', // pine
    text: '#fdfaf3',       // snow
    secondary: '#d9cfc0',
    primary: '#c0392b',    // cranberry
    accent: '#f5c542',     // gold
    serving: '#7ed957',
  },
  font: "Georgia, 'Times New Roman', serif",
};

/** Keeps only the keys that have a value, so spreading never lets `undefined` win. */
function definedOnly<T extends object>(obj: T | undefined): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj ?? {}).filter(([, value]) => value !== undefined),
  ) as Partial<T>;
}

/**
 * The theme to apply. Inactive: the operator's theme unchanged. Active: the Christmas tokens
 * fill every token the operator left unset; a token the operator set always wins. Never
 * mutates its input.
 */
export function resolveTheme(operator: ThemeTokens | undefined, active: boolean): ThemeTokens {
  const base = operator ?? {};
  if (!active) return base;

  const colors: ThemeColors = { ...CHRISTMAS_THEME.colors, ...definedOnly(base.colors) };
  return { ...CHRISTMAS_THEME, ...definedOnly(base), colors };
}
