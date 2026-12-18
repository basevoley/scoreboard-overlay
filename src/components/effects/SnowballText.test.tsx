import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import SnowballText from './SnowballText';

describe('SnowballText', () => {
  it('shows the celebration text and the flying snowball', () => {
    render(<SnowballText text="BOLAZO" primaryColor="#ff0000" />);
    expect(screen.getByTestId('snowball-text')).toHaveTextContent('BOLAZO');
    expect(screen.getByTestId('snowball')).toBeInTheDocument();
  });
});
