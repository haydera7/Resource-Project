import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DepartmentFormDialog } from '@/components/academic/department-form-dialog';

vi.mock('@/hooks/use-academic', () => ({
  useFacultiesQuery: () => ({
    data: {
      data: [
        { id: '550e8400-e29b-41d4-a716-446655440000', name: 'Engineering' },
      ],
    },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
}));

function renderWithQuery(ui: React.ReactNode) {
  const client = new QueryClient();
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>,
  );
}

describe('DepartmentFormDialog', () => {
  it('shows faculty as a read-only input for ADMIN', () => {
    renderWithQuery(
      <DepartmentFormDialog
        open={true}
        onOpenChange={vi.fn()}
        role="ADMIN"
        assignedFacultyId="550e8400-e29b-41d4-a716-446655440000"
        assignedFacultyName="Engineering"
        onSubmitValues={vi.fn()}
      />,
    );

    const readonlyInput = screen.getByLabelText(/assigned faculty/i);
    expect(readonlyInput).toHaveAttribute('readonly');
    expect(readonlyInput).toBeDisabled();
    expect(readonlyInput).toHaveValue('Engineering');
    expect(
      screen.queryByRole('button', { name: /faculty select/i }),
    ).not.toBeInTheDocument();
  });

  it('shows a selectable faculty combobox for SUPER_ADMIN', () => {
    renderWithQuery(
      <DepartmentFormDialog
        open={true}
        onOpenChange={vi.fn()}
        role="SUPER_ADMIN"
        onSubmitValues={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('button', { name: /faculty select/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByLabelText(/assigned faculty/i),
    ).not.toBeInTheDocument();
  });
});
