import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ApprovePaymentDialog } from '@/components/payments/approve-payment-dialog';
import { PaymentReviewView } from '@/components/payments/payment-review-view';
import { ApiError } from '@/types/api';
import { AdminPaymentDetail } from '@/types/payments';

const mockApproveMutateAsync = vi.fn();

vi.mock('@/hooks/use-payments', () => ({
  paymentKeys: {
    all: ['payments'],
    detail: (id: string) => ['payments', 'detail', id],
    pendingCount: ['payments', 'pending-count'],
    receiptUrl: (id: string) => ['payments', 'receipt-url', id],
  },
  useApprovePaymentMutation: () => ({
    mutateAsync: mockApproveMutateAsync,
    isPending: false,
  }),
  useRejectPaymentMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}));

function renderWithQuery(ui: React.ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>,
  );
}

const SAMPLE_PAYMENT: AdminPaymentDetail = {
  id: 'pay-1',
  student: {
    id: 'stu-1',
    fullName: 'Abebe Bikila',
    email: 'abebe@ju.edu.et',
    facultyName: 'Engineering',
    departmentName: 'Computer Science',
  },
  planId: 'plan-1',
  planSnapshot: {
    name: 'Monthly Plan',
    price: 150,
    currency: 'ETB',
    durationDays: 30,
  },
  expectedAmount: 150,
  currency: 'ETB',
  bankAccountId: 'ba-1',
  accountSnapshot: {
    bankAccountId: 'ba-1',
    bankName: 'Commercial Bank of Ethiopia',
    institutionKey: 'commercial bank of ethiopia',
    holderName: 'Jimma University SRMS',
    accountNumber: '1000-0000-1234',
    type: 'BANK',
    instructions: null,
    capturedAt: '2026-01-01T00:00:00.000Z',
  },
  transactionReference: 'FT-123456',
  receipt: null,
  status: 'PENDING',
  flags: [],
  subscriptionId: null,
  submittedAt: '2026-01-01T00:00:00.000Z',
  decidedAt: null,
  verification: null,
  events: [],
  otherPayments: [],
};

describe('Payment verification dialogs and review view', () => {
  it('keeps Approve confirm button disabled until checkbox is checked and handles PAYMENT_ALREADY_DECIDED', async () => {
    const onAlreadyDecided = vi.fn();
    mockApproveMutateAsync.mockRejectedValueOnce(
      new ApiError({
        statusCode: 409,
        error: 'Conflict',
        code: 'PAYMENT_ALREADY_DECIDED',
        message: 'Already decided',
      }),
    );

    renderWithQuery(
      <ApprovePaymentDialog
        payment={SAMPLE_PAYMENT}
        open={true}
        onOpenChange={vi.fn()}
        onApproved={vi.fn()}
        onAlreadyDecided={onAlreadyDecided}
      />,
    );

    const confirmBtn = screen.getByRole('button', {
      name: /confirm approval/i,
    });
    expect(confirmBtn).toBeDisabled();

    const checkbox = screen.getByRole('checkbox', {
      name: /i verified this transfer/i,
    });
    fireEvent.click(checkbox);
    expect(confirmBtn).toBeEnabled();

    fireEvent.click(confirmBtn);

    expect(
      await screen.findByText(/another admin already decided this payment/i),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(onAlreadyDecided).toHaveBeenCalledTimes(1);
    });
  });

  it('shows no Approve or Reject buttons for decided payments', () => {
    const decidedPayment: AdminPaymentDetail = {
      ...SAMPLE_PAYMENT,
      status: 'APPROVED',
      decidedAt: '2026-01-02T00:00:00.000Z',
      verification: {
        id: 'ver-1',
        decision: 'APPROVED',
        reason: null,
        verifiedById: 'admin-1',
        verifiedByName: 'Super Admin',
        decidedAt: '2026-01-02T00:00:00.000Z',
      },
    };

    renderWithQuery(
      <PaymentReviewView
        payment={decidedPayment}
        backHref="/payments"
        onDecisionDone={vi.fn()}
        onAlreadyDecided={vi.fn()}
      />,
    );

    expect(
      screen.getByText(/verification decision \(read-only\)/i),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /approve/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /reject/i }),
    ).not.toBeInTheDocument();
  });
});
