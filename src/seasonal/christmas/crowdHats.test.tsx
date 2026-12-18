import { describe, it, expect, afterEach } from 'vitest';
import { render } from '@testing-library/react';
import { crowdHatFor } from './crowdHats';
import DynamicCrowd from '../../components/effects/DynamicCrowd';

describe('crowdHatFor', () => {
  it('dresses every third supporter, alternating Santa and elf', () => {
    const hats = Array.from({ length: 10 }, (_, i) => crowdHatFor(i + 1));
    expect(hats).toEqual(['santa', null, null, 'elf', null, null, 'santa', null, null, 'elf']);
  });

  it('is deterministic', () => {
    expect(crowdHatFor(4)).toBe(crowdHatFor(4));
  });
});

describe('crowd hats in the cheering crowd', () => {
  afterEach(() => { delete document.documentElement.dataset.season; });
  const crowd = () => render(<DynamicCrowd primaryColor="#ff0000" secondaryColor="#ffffff" scarfText="HOLA" supporterCount={10} />);

  it('has no hats outside the season', () => {
    expect(crowd().container.querySelectorAll('[data-ov="crowd-hat"]')).toHaveLength(0);
  });

  it('puts hats on part of the crowd, both kinds, in season', () => {
    document.documentElement.dataset.season = 'christmas';
    const hats = [...crowd().container.querySelectorAll('[data-ov="crowd-hat"]')];
    expect(hats).toHaveLength(4);
    expect(new Set(hats.map(h => h.getAttribute('data-kind')))).toEqual(new Set(['santa', 'elf']));
  });
});
