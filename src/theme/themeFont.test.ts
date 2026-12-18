import { describe, it, expect } from 'vitest';

/**
 * Panels whose own text is not inside a table that already carries the font must set it themselves,
 * or they fall back to the browser's default and ignore the operator's font. jsdom does not compute
 * CSS-module styles, so this reads the stylesheet text from disk.
 */
const NODE_FS = 'node:fs'; // via a variable: the overlay has no Node typings
const readSheet = async (relative: string): Promise<string> => {
  const fs = await import(/* @vite-ignore */ NODE_FS);
  return fs.readFileSync(new URL(relative, import.meta.url), 'utf8');
};

const rule = (css: string, selector: string) =>
  new RegExp(`${selector.replace('.', '\\.')}\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? '';

describe('theme font', () => {
  it.each([
    ['PanelHeader', '../components/shared/PanelHeader.module.css', '.panel-header'],
    ['SponsorsPanel', '../components/panels/SponsorsPanel.module.css', '.panel'],
  ])('%s sets font-family from the theme on %s', async (_name, file, selector) => {
    expect(rule(await readSheet(file), selector)).toMatch(/font-family:\s*var\(--ov-font\)/);
  });
});
