import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import OrnamentText from './OrnamentText';

describe('OrnamentText', () => {
  it('shows the celebration text hanging from a string, with baubles around it', () => {
    render(<OrnamentText text="BOLAZO" primaryColor="#ff0000" />);
    expect(screen.getByTestId('ornament-text')).toHaveTextContent('BOLAZO');
    expect(screen.getAllByTestId('bauble')).toHaveLength(8);
  });
});
