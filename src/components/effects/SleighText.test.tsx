import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import SleighText from './SleighText';

describe('SleighText', () => {
  it('shows the celebration text and a sleigh', () => {
    render(<SleighText text="HO HO HO!!" primaryColor="#ff0000" />);
    expect(screen.getByTestId('sleigh-text')).toHaveTextContent('HO HO HO!!');
    expect(screen.getByTestId('sleigh')).toBeInTheDocument();
  });
});
