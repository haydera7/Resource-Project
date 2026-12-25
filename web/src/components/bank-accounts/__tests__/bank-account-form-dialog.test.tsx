import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BankAccountFormDialog } from '@/components/bank-accounts/bank-account-form-dialog';
import { BankAccountItem } from '@/types/bank-accounts';

const updateMutateAsync = vi.fn().mockResolvedValue({});
const createMutateAsync = vi.fn().mockResolvedValue({});

vi.mock('@/hooks/use-bank-accounts', () => ({
  bankAccountKeys: { all: ['bank-accounts'] },
  useCreateBankAccountMutation: () => ({
    mutateAsync: createMutateAsync,
    isPending: false,
  }),
  useUpdateBankAccountMutation: () => ({
    mutateAsync: updateMutateAsync,
    isPending: false,
  }),
}));

function renderWithQuery(ui: React.ReactNode) {
  const client = new QueryClient();
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>,
  );
}

const EXISTING_ACCOUNT: BankAccountItem = {
  id: 'ba-1',
  bankName: 'Commercial Bank of Ethiopia',
  holderName: 'Jimma University SRMS',
  accountNumber: '1000-0000-1234',
  type: 'BANK',
  status: 'ACTIVE',
  instructions: 'Include student ID',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

describe('BankAccountFormDialog', () => {
  it('shows warning and requires confirmation when account number changes on edit', async () => {
    updateMutateAsync.mockClear();

    renderWithQuery(
      <BankAccountFormDialog
        open={true}
        account={EXISTING_ACCOUNT}
        onOpenChange={vi.fn()}
      />,
    );

    const numberInput = screen.getByLabelText(/account number/i);
    fireEvent.change(numberInput, { target: { value: '1000-0000-9876' } });

    // First submit click shows warning instead of saving
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));

    expect(
      await screen.findByText(/students will see the new details/i),
    ).toBeInTheDocument();
    expect(updateMutateAsync).not.toHaveBeenCalled();

    // Second click on "Confirm & Save" submits the update
    fireEvent.click(screen.getByRole('button', { name: /confirm & save/i }));

    await waitFor(() => {
      expect(updateMutateAsync).toHaveBeenCalledTimes(1);
    });
  });
});
