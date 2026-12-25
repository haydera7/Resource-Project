import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LoginPage from '@/app/(auth)/login/page';
import { ApiError } from '@/types/api';

const mockReplace = vi.fn();
const mockLogin = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/providers/auth-provider', () => ({
  useAuth: () => ({ login: mockLogin }),
}));

describe('LoginPage', () => {
  beforeEach(() => {
    mockReplace.mockReset();
    mockLogin.mockReset();
  });

  it('toggles password visibility and displays student rejection error', async () => {
    mockLogin.mockRejectedValueOnce(
      new ApiError({
        statusCode: 403,
        error: 'Forbidden',
        message: 'Students use the mobile app',
      }),
    );

    render(<LoginPage />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/^password$/i);
    const toggleBtn = screen.getByRole('button', { name: /show password/i });

    expect(passwordInput).toHaveAttribute('type', 'password');
    fireEvent.click(toggleBtn);
    expect(passwordInput).toHaveAttribute('type', 'text');

    fireEvent.change(emailInput, { target: { value: 'student@ju.edu.et' } });
    fireEvent.change(passwordInput, { target: { value: 'Password123' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Students use the mobile app',
      );
    });
  });
});
