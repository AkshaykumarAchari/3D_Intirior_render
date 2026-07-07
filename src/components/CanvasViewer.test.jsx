import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import CanvasViewer from './CanvasViewer';

describe('CanvasViewer Component', () => {
  it('renders the initial state correctly', () => {
    render(<CanvasViewer />);

    // Check if the "Swap Floors" button is present
    const button = screen.getByText(/Swap Floors/i);
    expect(button).not.toBeNull();
  });
});
