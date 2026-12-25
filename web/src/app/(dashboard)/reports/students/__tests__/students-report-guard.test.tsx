import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import StudentsReportPage from '@/app/(dashboard)/reports/students/page';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => '/reports/students',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/providers/auth-provider', () => ({
  useAuth: () => ({
    user: {
      id: 'admin-1',
      fullName: 'Faculty Admin',
      email: 'admin@ju.edu.et',
      role: 'ADMIN',
      status: 'ACTIVE',
      facultyId: 'fac-1',
    },
    isLoading: false,
    isAuthenticated: true,
  }),
}));

describe('StudentsReportPage role guard', () => {
  it('blocks ADMIN with a 403 Forbidden screen', () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <StudentsReportPage />
      </QueryClientProvider>,
    );

    expect(screen.getByText('403 — Forbidden')).toBeInTheDocument();
    expect(screen.getByText('Access Denied')).toBeInTheDocument();
  });
});
