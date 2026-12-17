import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import TeamComparisonTable from '../../components/panels/TeamComparisonTable';
import Lineup from '../../components/panels/Lineup';
import AfterMatchStats from '../../components/panels/AfterMatchStats';
import { initialMatchDetails, initialMatchData, initialRuntimeConfig } from '../../mockData';

/** The stats panels wrap each team logo in a slot so christmas.css can hang a hat on it. */
const slots = (root: HTMLElement, size: string) => root.querySelectorAll(`[data-ov="logo-slot-${size}"]`);

describe('team logo hat slots', () => {
  it('wraps both logos of the team comparison table', () => {
    const { container } = render(<TeamComparisonTable matchDetails={initialMatchDetails} enabled />);
    expect(slots(container, 'lg')).toHaveLength(2);
    expect(container.querySelectorAll('[data-ov="logo-slot-lg"] img, [data-ov="logo-slot-lg"] svg')).toHaveLength(2);
  });

  it('wraps both logos of the lineup with the 110px slot', () => {
    const { container } = render(<Lineup matchDetails={initialMatchDetails} config={{ ...initialRuntimeConfig.lineup, enabled: true }} />);
    expect(slots(container, '110')).toHaveLength(2);
  });

  it('wraps both logos of the after-match stats outside the clipped circle', () => {
    const { container } = render(
      <AfterMatchStats
        matchDetails={initialMatchDetails}
        matchData={initialMatchData}
        afterMatchConfig={{ ...initialRuntimeConfig.afterMatch, enabled: true }}
      />,
    );
    expect(slots(container, 'lg')).toHaveLength(2);
  });
});
