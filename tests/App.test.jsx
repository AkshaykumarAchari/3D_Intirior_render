import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import App from '../src/App';

describe('App', () => {
  it('renders DashboardLayout', () => {
    render(<App />);
    expect(screen.getByText('Live Project: Modern Living Room')).toBeTruthy();
  });
});
