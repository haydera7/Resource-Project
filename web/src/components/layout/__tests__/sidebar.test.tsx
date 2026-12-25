import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Sidebar } from '@/components/layout/sidebar';

vi.mock('next/navigation', () => ({
  usePathname: () => '/departments',
}));

function renderSidebar(role: 'ADMIN' | 'SUPER_ADMIN') {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <Sidebar role={role} mobileOpen={false} onCloseMobile={vi.fn()} />
    </QueryClientProvider>,
  );
}

describe('Sidebar role filtering', () => {
  it('hides SUPER_ADMIN-only items for ADMIN while keeping Dashboard, Departments, Courses, Resources, and Faculty statistics', () => {
    renderSidebar('ADMIN');

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Academic Structure')).toBeInTheDocument();
    expect(screen.getByText('Content')).toBeInTheDocument();
    expect(screen.getByText('Reports')).toBeInTheDocument();
    expect(screen.getByText('Departments')).toBeInTheDocument();
    expect(screen.getByText('Courses')).toBeInTheDocument();
    expect(screen.getByText('Resources')).toBeInTheDocument();
    expect(screen.getByText('Faculty statistics')).toBeInTheDocument();
    expect(screen.queryByText('Faculties')).not.toBeInTheDocument();
    expect(screen.queryByText('Categories')).not.toBeInTheDocument();
    expect(screen.queryByText('Admins')).not.toBeInTheDocument();
    expect(screen.queryByText('Plans')).not.toBeInTheDocument();
    expect(screen.queryByText('Bank Accounts')).not.toBeInTheDocument();
    expect(screen.queryByText('Payment Verification')).not.toBeInTheDocument();
    expect(screen.queryByText('Students')).not.toBeInTheDocument();
    expect(screen.queryByText('Subscriptions')).not.toBeInTheDocument();
  });

  it('shows Faculties, Departments, Courses, Subscriptions, and all Reports items for SUPER_ADMIN', () => {
    renderSidebar('SUPER_ADMIN');

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Faculties')).toBeInTheDocument();
    expect(screen.getByText('Departments')).toBeInTheDocument();
    expect(screen.getByText('Courses')).toBeInTheDocument();
    expect(screen.getByText('Categories')).toBeInTheDocument();
    expect(screen.getByText('Resources')).toBeInTheDocument();
    expect(screen.getByText('Plans')).toBeInTheDocument();
    expect(screen.getByText('Bank Accounts')).toBeInTheDocument();
    expect(screen.getByText('Payment Verification')).toBeInTheDocument();
    expect(screen.getByText('Students')).toBeInTheDocument();
    expect(screen.getByText('Faculty statistics')).toBeInTheDocument();
  });

  it('collapses and expands a sidebar group when its title is clicked', () => {
    renderSidebar('SUPER_ADMIN');

    const reportsBtn = screen.getByRole('button', { name: /Reports/i });
    expect(reportsBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Students')).toBeInTheDocument();

    fireEvent.click(reportsBtn);
    expect(reportsBtn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Students')).not.toBeInTheDocument();

    fireEvent.click(reportsBtn);
    expect(reportsBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Students')).toBeInTheDocument();
  });
});
