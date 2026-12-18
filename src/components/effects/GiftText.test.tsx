import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import GiftText from './GiftText';

describe('GiftText', () => {
  it('shows the celebration text and the gift box', () => {
    render(<GiftText text="REGALO" primaryColor="#ff0000" />);
    expect(screen.getByTestId('gift-text')).toHaveTextContent('REGALO');
    expect(screen.getByTestId('gift')).toBeInTheDocument();
  });
});
