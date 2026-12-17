import type { ReactElement } from 'react';
import { describe, it, expect } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import Scoreboard from '../scoreboard/Scoreboard';
import VerticalTableScoreboard from '../scoreboard/VerticalTableScoreboard';
import LowerThirdMatchup from '../lower-thirds/LowerThirdMatchup';
import MatchupPresentation from '../panels/MatchupPresentation';
import Lineup from '../panels/Lineup';
import TeamComparisonTable from '../panels/TeamComparisonTable';
import AfterMatchStats from '../panels/AfterMatchStats';
import LiveScoreboard from '../spectator/LiveScoreboard';
import { initialConfig, initialMatchData, initialMatchDetails } from '../../mockData';

// Every place the overlay draws a team logo must survive a missing or dead URL without showing
// the browser's broken-image icon. One team has no URL at all, the other a URL that will fail.
const details = {
  ...initialMatchDetails,
  teams: { teamA: 'Alfa CV', teamB: 'Beta CV' },
  teamLogos: { teamA: '', teamB: 'https://dead.test/beta.png' },
};

const scoreboard = { ...initialConfig.scoreboard, enabled: true };

const CONSUMERS: Array<[string, () => ReactElement]> = [
  ['Scoreboard (classic)', () => (
    <Scoreboard matchDetails={details} matchData={initialMatchData} scoreboardConfig={scoreboard} enabled panelData={null} shouldAnimate={false} />
  )],
  ['VerticalTableScoreboard', () => (
    <VerticalTableScoreboard matchDetails={details} matchData={initialMatchData} scoreboardConfig={scoreboard} enabled panelData={null} shouldAnimate={false} />
  )],
  ['LowerThirdMatchup', () => <LowerThirdMatchup matchDetails={details} enabled />],
  ['MatchupPresentation', () => <MatchupPresentation matchDetails={details} enabled />],
  ['Lineup', () => <Lineup matchDetails={details} config={{ ...initialConfig.lineup, enabled: true }} />],
  ['TeamComparisonTable', () => <TeamComparisonTable matchDetails={details} enabled />],
  ['AfterMatchStats', () => (
    <AfterMatchStats matchDetails={details} matchData={initialMatchData} afterMatchConfig={{ ...initialConfig.afterMatch, enabled: true }} />
  )],
  ['LiveScoreboard (spectator)', () => <LiveScoreboard matchDetails={details} matchData={initialMatchData} status="connected" />],
];

describe.each(CONSUMERS)('%s team logos', (_name, renderConsumer) => {
  it('draws the generic shield for a team with no logo URL, and never an empty <img>', () => {
    const { container } = render(renderConsumer());

    expect(container.querySelectorAll('img[alt="Alfa CV"]')).toHaveLength(0);
    expect(container.querySelectorAll('svg[aria-label="Alfa CV"]').length).toBeGreaterThan(0);
  });

  it('keeps the real <img> for a team whose URL has not failed (yet)', () => {
    const { container } = render(renderConsumer());

    const imgs = container.querySelectorAll('img[alt="Beta CV"]');
    expect(imgs.length).toBeGreaterThan(0);
    imgs.forEach(img => expect(img).toHaveAttribute('src', 'https://dead.test/beta.png'));
  });

  it('swaps a failing logo for the shield', () => {
    const { container } = render(renderConsumer());

    container.querySelectorAll('img[alt="Beta CV"]').forEach(img => fireEvent.error(img));

    expect(container.querySelectorAll('img[alt="Beta CV"]')).toHaveLength(0);
    expect(container.querySelectorAll('svg[aria-label="Beta CV"]').length).toBeGreaterThan(0);
  });
});
