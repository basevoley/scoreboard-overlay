import { describe, it, expect, beforeEach } from 'vitest';
import { applyTheme } from './tokens';

const root = () => document.documentElement;
const getVar = (name: string) => root().style.getPropertyValue(name);

beforeEach(() => {
  root().removeAttribute('style');
});

describe('applyTheme — writing', () => {
  it('writes the defined colours', () => {
    applyTheme({ colors: { primary: '#c0392b', accent: '#f5c542' } });
    expect(getVar('--ov-primary')).toBe('#c0392b');
    expect(getVar('--ov-primary-rgb')).toBe('192 57 43');
    expect(getVar('--ov-accent')).toBe('#f5c542');
  });

  it('derives the background variants from the background colour', () => {
    applyTheme({ colors: { background: '#34495e' } });
    expect(getVar('--ov-bg')).toBe('#34495e');
    expect(getVar('--ov-bg-alt')).not.toBe('');
    expect(getVar('--ov-bg-alt-rgb')).not.toBe('');
    expect(getVar('--ov-row-even')).not.toBe('');
    expect(getVar('--ov-row-odd')).not.toBe('');
  });

  it('writes text, font, radius and animation', () => {
    applyTheme({ colors: { text: '#ffffff', secondary: '#cccccc' }, font: 'Georgia, serif', radius: '2px', animation: '1s' });
    expect(getVar('--ov-text')).toBe('#ffffff');
    expect(getVar('--ov-text-rgb')).toBe('255 255 255');
    expect(getVar('--ov-text-muted')).toBe('#cccccc');
    expect(getVar('--ov-font')).toBe('Georgia, serif');
    expect(getVar('--ov-radius')).toBe('2px');
    expect(getVar('--ov-anim')).toBe('1s');
  });

  it('leaves untouched variables unset so theme.css defaults apply', () => {
    applyTheme({ colors: { primary: '#c0392b' } });
    expect(getVar('--ov-bg')).toBe('');
    expect(getVar('--ov-font')).toBe('');
  });

  it('is idempotent', () => {
    const theme = { colors: { background: '#14452f', primary: '#c0392b' }, font: 'Georgia, serif' };
    applyTheme(theme);
    const first = root().getAttribute('style');
    applyTheme(theme);
    expect(root().getAttribute('style')).toBe(first);
  });
});

describe('applyTheme — clearing', () => {
  it('removes variables the new theme no longer defines', () => {
    applyTheme({ colors: { primary: '#c0392b' }, font: 'Georgia, serif' });
    applyTheme({ colors: { accent: '#f5c542' } });

    expect(getVar('--ov-primary')).toBe('');
    expect(getVar('--ov-primary-rgb')).toBe('');
    expect(getVar('--ov-font')).toBe('');
    expect(getVar('--ov-accent')).toBe('#f5c542');
  });

  it('removes the derived background variables with the background', () => {
    applyTheme({ colors: { background: '#14452f' } });
    applyTheme({});

    ['--ov-bg', '--ov-bg-alt', '--ov-bg-alt-rgb', '--ov-row-even', '--ov-row-odd']
      .forEach(name => expect(getVar(name)).toBe(''));
  });

  it('an empty theme restores every default (nothing left inline)', () => {
    applyTheme({
      colors: {
        background: '#14452f', text: '#fdfaf3', secondary: '#d9cfc0',
        primary: '#c0392b', accent: '#f5c542', serving: '#7ed957',
      },
      font: 'Georgia, serif', radius: '2px', animation: '1s',
    });
    applyTheme({});

    expect(root().getAttribute('style') ?? '').toBe('');
  });

  it('does not touch unrelated inline styles', () => {
    root().style.setProperty('--unrelated', 'keep');
    applyTheme({ colors: { primary: '#c0392b' } });
    applyTheme({});
    expect(getVar('--unrelated')).toBe('keep');
  });
});
