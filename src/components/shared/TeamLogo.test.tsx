import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import TeamLogo from './TeamLogo';

// WCAG relative-luminance contrast of an "rgb(r, g, b)" colour against white.
function contrastAgainstWhite(rgb: string): number {
  const [r, g, b] = (rgb.match(/\d+/g) ?? []).map(Number).map(v => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
}

const logoOf = (container: HTMLElement) => container.querySelector('img');
const shieldOf = (container: HTMLElement) => container.querySelector('svg');

describe('TeamLogo', () => {
  it('renders the club logo when the URL loads', () => {
    const { container } = render(<TeamLogo src="https://x.test/club.png" alt="CV Iniesta" className="logo" />);

    const img = logoOf(container)!;
    expect(img).toHaveAttribute('src', 'https://x.test/club.png');
    expect(img).toHaveAttribute('alt', 'CV Iniesta');
    expect(img).toHaveClass('logo');
    expect(shieldOf(container)).toBeNull();
  });

  describe('shows the generic shield instead of a broken image', () => {
    it.each([
      ['undefined', undefined],
      ['an empty string', ''],
      ['only whitespace', '   '],
    ])('when the URL is %s, without requesting anything', (_label, src) => {
      const { container } = render(<TeamLogo src={src} alt="CV Iniesta" className="logo" />);

      expect(logoOf(container)).toBeNull();
      expect(shieldOf(container)).toBeInTheDocument();
    });

    it('when the image fails to load (404, unreachable host, not an image...)', () => {
      const { container } = render(<TeamLogo src="https://dead.test/x.png" alt="CV Iniesta" className="logo" />);

      fireEvent.error(logoOf(container)!);

      expect(logoOf(container)).toBeNull();
      expect(shieldOf(container)).toBeInTheDocument();
    });
  });

  it('gives the shield the same class as the logo, so each panel sizes it identically', () => {
    const { container } = render(<TeamLogo src="" alt="CV Iniesta" className="team-logo" />);

    expect(shieldOf(container)).toHaveClass('team-logo');
  });

  it('names the shield after the team, for the same accessibility the logo had', () => {
    render(<TeamLogo src="" alt="CV Iniesta" />);

    expect(screen.getByRole('img', { name: 'CV Iniesta' })).toBeInTheDocument();
  });

  it('draws an outline that stays visible on the white circle every panel puts logos in', () => {
    const { container } = render(<TeamLogo src="" alt="CV Iniesta" />);

    const stroke = container.querySelector('path')!.style.stroke;

    // Not a theme colour: the circle is white whatever the theme, so a light outline would vanish.
    expect(contrastAgainstWhite(stroke)).toBeGreaterThanOrEqual(3); // WCAG minimum for graphics
  });

  it('keeps the shield on re-render with the same failing URL (no retry loop)', () => {
    const { container, rerender } = render(<TeamLogo src="https://dead.test/x.png" alt="A" />);
    fireEvent.error(logoOf(container)!);

    rerender(<TeamLogo src="https://dead.test/x.png" alt="A" />);

    expect(logoOf(container)).toBeNull();
    expect(shieldOf(container)).toBeInTheDocument();
  });

  it('recovers when the URL changes, e.g. the operator loads another match', () => {
    const { container, rerender } = render(<TeamLogo src="https://dead.test/x.png" alt="A" />);
    fireEvent.error(logoOf(container)!);

    rerender(<TeamLogo src="https://ok.test/new.png" alt="B" />);

    expect(logoOf(container)).toHaveAttribute('src', 'https://ok.test/new.png');
    expect(shieldOf(container)).toBeNull();
  });

  it('falls back again if the new URL also fails', () => {
    const { container, rerender } = render(<TeamLogo src="https://a.test/1.png" alt="A" />);
    fireEvent.error(logoOf(container)!);
    rerender(<TeamLogo src="https://b.test/2.png" alt="A" />);

    fireEvent.error(logoOf(container)!);

    expect(shieldOf(container)).toBeInTheDocument();
  });
});
