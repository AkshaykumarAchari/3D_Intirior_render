import { expect, test } from 'vitest';
import React from 'react';
import { render } from '@testing-library/react';
import DashboardLayout from './DashboardLayout';

test('DashboardLayout renders successfully', () => {
  const { container } = render(<DashboardLayout>Test Child</DashboardLayout>);
  expect(container).toBeDefined();
});
