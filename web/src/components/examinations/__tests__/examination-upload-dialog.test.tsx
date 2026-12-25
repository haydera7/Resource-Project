import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ExaminationUploadDialog } from '@/components/examinations/examination-upload-dialog';

const DEPT_A = '550e8400-e29b-41d4-a716-446655440001';
const DEPT_B = '550e8400-e29b-41d4-a716-446655440002';
const COURSE_A1 = '660e8400-e29b-41d4-a716-446655440001';

vi.mock('@/providers/auth-provider', () => ({
  useAuth: () => ({
    user: {
      id: 'user-1',
      role: 'SUPER_ADMIN',
      facultyId: null,
    },
  }),
}));

vi.mock('@/hooks/use-academic', () => ({
  useDepartmentsQuery: () => ({
    data: {
      data: [
        { id: DEPT_A, name: 'Computer Science', code: 'CS' },
        { id: DEPT_B, name: 'Software Engineering', code: 'SE' },
      ],
    },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
  useCoursesQuery: (params: { departmentId?: string }) => ({
    data: {
      data:
        params.departmentId === DEPT_A
          ? [
              {
                id: COURSE_A1,
                name: 'Algorithms',
                code: 'CS301',
                departmentId: DEPT_A,
              },
            ]
          : [],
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

describe('ExaminationUploadDialog', () => {
  it('resets the selected course when the department changes', async () => {
    renderWithQuery(
      <ExaminationUploadDialog
        open={true}
        onOpenChange={vi.fn()}
        defaultDepartmentId={DEPT_A}
      />,
    );

    // Select a course under Department A
    const courseTrigger = screen.getByRole('button', {
      name: /course select/i,
    });
    fireEvent.click(courseTrigger);
    const courseOption = await screen.findByText(/CS301 - Algorithms/i);
    fireEvent.click(courseOption);

    expect(courseTrigger).toHaveTextContent('CS301 - Algorithms');

    // Change department to Department B
    const deptTrigger = screen.getByRole('button', {
      name: /department select/i,
    });
    fireEvent.click(deptTrigger);
    const deptBOption = await screen.findByText(/Software Engineering/i);
    fireEvent.click(deptBOption);

    // Course select should reset to placeholder
    expect(
      screen.getByRole('button', { name: /course select/i }),
    ).toHaveTextContent(/select a course/i);
  });
});
