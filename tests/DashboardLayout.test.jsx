import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import DashboardLayout from '../src/components/DashboardLayout';

describe('DashboardLayout', () => {
  it('renders the Dashboard and Projects tabs', () => {
    render(<DashboardLayout activeTab="dashboard" />);

    // Check if the tabs exist in the sidebar (there are two Dashboard texts, one in title, one in nav)
    expect(screen.getAllByText('Dashboard')[0]).toBeInTheDocument();
    expect(screen.getByText('Projects')).toBeInTheDocument();
  });

  it('calls onTabChange when a tab is clicked', () => {
    const onTabChangeMock = vi.fn();
    render(<DashboardLayout activeTab="dashboard" onTabChange={onTabChangeMock} />);

    // Find the Projects tab and click it
    const projectsTab = screen.getByText('Projects').closest('a');
    fireEvent.click(projectsTab);

    expect(onTabChangeMock).toHaveBeenCalledWith('projects');
  });

  it('visually updates active state based on activeTab prop', () => {
    const { rerender } = render(<DashboardLayout activeTab="dashboard" />);

    // Check if Dashboard is active
    let dashboardTabItem = screen.getAllByText('Dashboard')[0].closest('li');
    expect(dashboardTabItem).toHaveClass('active');

    // Rerender with 'projects' as active
    rerender(<DashboardLayout activeTab="projects" />);

    dashboardTabItem = screen.getAllByText('Dashboard')[0].closest('li');
    let projectsTabItem = screen.getByText('Projects').closest('li');

    expect(dashboardTabItem).not.toHaveClass('active');
    expect(projectsTabItem).toHaveClass('active');
  });
});
