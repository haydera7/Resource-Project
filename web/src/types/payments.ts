import { PaginationParams } from '@/types/api';
import { BankAccountType } from '@/types/bank-accounts';

export type PaymentStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type PaymentDecision = 'APPROVED' | 'REJECTED';
export type PaymentFlagCode =
  | 'DUPLICATE_RECEIPT'
  | 'REFERENCE_PREVIOUSLY_REJECTED'
  | 'RAPID_RESUBMISSION';
export type PaymentFlagSeverity = 'LOW' | 'MEDIUM' | 'HIGH';

export interface PaymentFlag {
  code: PaymentFlagCode;
  severity: PaymentFlagSeverity;
  detail: string;
}

export interface AdminPaymentListItem {
  id: string;
  student: {
    id: string;
    fullName: string;
    email: string;
  };
  planName: string;
  expectedAmount: number;
  currency: string;
  bankName: string;
  transactionReference: string | null;
  hasReceipt: boolean;
  flags: PaymentFlag[];
  status: PaymentStatus;
  submittedAt: string;
  decidedAt: string | null;
}

export interface AdminPaymentDetail {
  id: string;
  student: {
    id: string;
    fullName: string;
    email: string;
    facultyName: string | null;
    departmentName: string | null;
  };
  planId: string;
  planSnapshot: {
    name: string;
    price: number;
    currency: string;
    durationDays: number;
  };
  expectedAmount: number;
  currency: string;
  bankAccountId: string;
  accountSnapshot: {
    bankAccountId: string;
    bankName: string;
    institutionKey: string;
    holderName: string;
    accountNumber: string;
    type: BankAccountType;
    instructions: string | null;
    capturedAt: string;
  };
  transactionReference: string | null;
  receipt: {
    mimeType: string;
    sizeBytes: number;
  } | null;
  status: PaymentStatus;
  flags: PaymentFlag[];
  subscriptionId: string | null;
  submittedAt: string;
  decidedAt: string | null;
  verification: {
    id: string;
    decision: PaymentDecision;
    reason: string | null;
    verifiedById: string;
    verifiedByName: string | null;
    decidedAt: string;
  } | null;
  events: Array<{
    id: string;
    fromStatus: PaymentStatus | null;
    toStatus: PaymentStatus;
    actorId: string | null;
    note: string | null;
    createdAt: string;
  }>;
  otherPayments: Array<{
    id: string;
    status: PaymentStatus;
    submittedAt: string;
  }>;
}

export interface ReceiptSignedUrl {
  url: string;
  expiresAt: string;
  mimeType: string;
}

export interface ListPaymentsParams extends PaginationParams {
  status?: PaymentStatus;
  planId?: string;
  bankAccountId?: string;
  dateFrom?: string;
  dateTo?: string;
  flagged?: boolean;
  search?: string;
}
