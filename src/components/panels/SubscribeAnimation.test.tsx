import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import SubscribeAnimation from './SubscribeAnimation';
import type { SubscribeConfig } from '../../types/config';

const confettiMock = vi.hoisted(() => vi.fn());
vi.mock('canvas-confetti', () => ({ default: confettiMock }));

const makeConfig = (overrides: Partial<SubscribeConfig> = {}): SubscribeConfig => ({
  enabled: true,
  position: 'top-left',
  logoUrl: 'logo.png',
  callToActionText: 'Subscribe',
  buttonColor: '#ff0000',
  ...overrides,
});

describe('SubscribeAnimation', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    confettiMock.mockClear();
  });
  afterEach(() => vi.useRealTimers());

  it('renders nothing while disabled', () => {
    const { container } = render(<SubscribeAnimation config={makeConfig({ enabled: false })} />);
    expect(container).toBeEmptyDOMElement();
    expect(confettiMock).not.toHaveBeenCalled();
  });

  it('mounts and fires confetti once when enabled', () => {
    const { rerender } = render(<SubscribeAnimation config={makeConfig({ enabled: false })} />);
    rerender(<SubscribeAnimation config={makeConfig()} />);
    act(() => { vi.advanceTimersByTime(100); });

    expect(screen.getByText('Subscribe')).toBeInTheDocument();
    expect(confettiMock).toHaveBeenCalledTimes(1);
  });

  it('unmounts after the fade-out when disabled', () => {
    const { rerender, container } = render(<SubscribeAnimation config={makeConfig()} />);
    expect(screen.getByText('Subscribe')).toBeInTheDocument();

    rerender(<SubscribeAnimation config={makeConfig({ enabled: false })} />);
    expect(screen.getByText('Subscribe')).toBeInTheDocument(); // still fading out
    act(() => { vi.advanceTimersByTime(500); });
    expect(container).toBeEmptyDOMElement();
  });

  describe('Christmas hat layer', () => {
    const hatLayer = (root: HTMLElement) => root.querySelector('[data-ov="logo-slot-layer"]');
    const logoBox = () => screen.getByAltText('Channel Logo').parentElement as HTMLElement;

    afterEach(() => { delete document.documentElement.dataset.season; });

    it('is not rendered outside the season', () => {
      const { container } = render(<SubscribeAnimation config={makeConfig()} />);
      expect(hatLayer(container)).toBeNull();
    });

    it('is rendered in the season, hidden from assistive tech', () => {
      document.documentElement.dataset.season = 'christmas';
      const { container } = render(<SubscribeAnimation config={makeConfig()} />);
      expect(hatLayer(container)).not.toBeNull();
      expect(hatLayer(container)).toHaveAttribute('aria-hidden', 'true');
    });

    it('does not change the logo or the rest of the panel', () => {
      document.documentElement.dataset.season = 'christmas';
      render(<SubscribeAnimation config={makeConfig()} />);
      expect(screen.getByAltText('Channel Logo')).toBeInTheDocument();
      expect(screen.getByText('Subscribe')).toBeInTheDocument();
    });

    it('pulses in step with the logo, so the hat grows and shrinks with it', () => {
      document.documentElement.dataset.season = 'christmas';
      const { container } = render(<SubscribeAnimation config={makeConfig()} />);

      for (const elapsed of [0, 400, 900, 1250, 2000]) {
        act(() => { vi.advanceTimersByTime(elapsed === 0 ? 0 : 350); });
        expect((hatLayer(container) as HTMLElement).style.transform).toBe(logoBox().style.transform);
      }
    });
  });
});
