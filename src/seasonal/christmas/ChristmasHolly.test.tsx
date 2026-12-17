import { describe, it, expect, afterEach } from 'vitest';
import { render } from '@testing-library/react';
import ChristmasHolly from './ChristmasHolly';
import LowerThirdMatchup from '../../components/lower-thirds/LowerThirdMatchup';
import SocialMediaLowerThird from '../../components/lower-thirds/SocialMediaLowerThird';
import Scoreboard from '../../components/scoreboard/Scoreboard';
import VerticalTableScoreboard from '../../components/scoreboard/VerticalTableScoreboard';
import SponsorsPanel from '../../components/panels/SponsorsPanel';
import { initialMatchDetails, initialMatchData, initialRuntimeConfig } from '../../mockData';

const holly = (root: HTMLElement) => root.querySelector('[data-ov="holly"]');
const season = (on: boolean) => {
  if (on) document.documentElement.dataset.season = 'christmas';
  else delete document.documentElement.dataset.season;
};

const social = {
  enabled: true,
  position: 'top-left',
  channels: [
    { network: 'YouTube', handle: 'canal', icon: '' },
    { network: 'Web', handle: 'sitio.es', icon: '' },
  ],
};

afterEach(() => season(false));

describe('ChristmasHolly', () => {
  it('renders nothing outside the season', () => {
    const { container } = render(<ChristmasHolly />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders a decorative sprig in season', () => {
    season(true);
    const { container } = render(<ChristmasHolly />);
    expect(holly(container)).not.toBeNull();
    expect(holly(container)).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('holly on the small panels', () => {
  it('is on the lower-third matchup in season only', () => {
    const off = render(<LowerThirdMatchup matchDetails={initialMatchDetails} enabled />);
    expect(holly(off.container)).toBeNull();
    off.unmount();

    season(true);
    const on = render(<LowerThirdMatchup matchDetails={initialMatchDetails} enabled />);
    expect(holly(on.container)).not.toBeNull();
  });

  it.each([
    ['classic', Scoreboard],
    ['vertical-table', VerticalTableScoreboard],
  ])('is on the %s scoreboard in season only', (_name, Board) => {
    const props = {
      matchDetails: initialMatchDetails,
      matchData: initialMatchData,
      enabled: true,
      scoreboardConfig: initialRuntimeConfig.scoreboard,
      panelData: null,
      shouldAnimate: false,
    };
    const off = render(<Board {...props} />);
    expect(holly(off.container)).toBeNull();
    off.unmount();

    season(true);
    const on = render(<Board {...props} />);
    expect(holly(on.container)).not.toBeNull();
  });

  it('is on the sponsors panel in season only', () => {
    const config = { enabled: true, displayTime: 5, imageUrls: ['a.png', 'b.png'] } as never;
    const off = render(<SponsorsPanel sponsorsConfig={config} />);
    expect(holly(off.container)).toBeNull();
    off.unmount();

    season(true);
    const on = render(<SponsorsPanel sponsorsConfig={config} />);
    expect(holly(on.container)).not.toBeNull();
  });

  it('is on the social media cycler in season only', () => {
    const off = render(<SocialMediaLowerThird socialMediaConfig={social} />);
    expect(holly(off.container)).toBeNull();
    off.unmount();

    season(true);
    const on = render(<SocialMediaLowerThird socialMediaConfig={social} />);
    expect(holly(on.container)).not.toBeNull();
  });
});
