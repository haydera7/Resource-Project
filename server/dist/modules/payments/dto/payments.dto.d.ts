import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { BankAccountSnapshot } from '../../bank-accounts/dto/bank-accounts.dto';
import { PaymentDecision, PaymentFlag, PaymentPlanSnapshot, PaymentStatus } from '../enums/payment.enums';
export declare class SubmitPaymentDto {
    planId: string;
    bankAccountId: string;
    transactionReference?: string;
}
export declare class RejectPaymentDto {
    reason: string;
}
export declare class ListStudentPaymentsQueryDto extends PaginationQueryDto {
}
export declare class ListAdminPaymentsQueryDto extends PaginationQueryDto {
    status?: PaymentStatus;
    planId?: string;
    bankAccountId?: string;
    fromDate?: string;
    toDate?: string;
    flagged?: boolean;
    search?: string;
}
export interface StudentPaymentSubmissionResponse {
    id: string;
    status: PaymentStatus;
    expectedAmount: number;
    currency: string;
    planName: string;
    bankName: string;
    submittedAt: Date;
}
export interface StudentPaymentHistoryItem {
    id: string;
    planName: string;
    expectedAmount: number;
    currency: string;
    bankName: string;
    accountNumber: string;
    transactionReference: string | null;
    hasReceipt: boolean;
    status: PaymentStatus;
    rejectionReason: string | null;
    submittedAt: Date;
    decidedAt: Date | null;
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
    submittedAt: Date;
    decidedAt: Date | null;
}
export interface AdminPaymentDetailResponse {
    id: string;
    student: {
        id: string;
        fullName: string;
        email: string;
        facultyName: string | null;
        departmentName: string | null;
    };
    planId: string;
    planSnapshot: PaymentPlanSnapshot;
    expectedAmount: number;
    currency: string;
    bankAccountId: string;
    accountSnapshot: BankAccountSnapshot;
    transactionReference: string | null;
    receipt: {
        mimeType: string;
        sizeBytes: number;
    } | null;
    status: PaymentStatus;
    flags: PaymentFlag[];
    subscriptionId: string | null;
    submittedAt: Date;
    decidedAt: Date | null;
    verification: {
        id: string;
        decision: PaymentDecision;
        reason: string | null;
        verifiedById: string;
        verifiedByName: string | null;
        decidedAt: Date;
    } | null;
    events: Array<{
        id: string;
        fromStatus: PaymentStatus | null;
        toStatus: PaymentStatus;
        actorId: string | null;
        note: string | null;
        createdAt: Date;
    }>;
    otherPayments: Array<{
        id: string;
        status: PaymentStatus;
        submittedAt: Date;
    }>;
}
export interface ReceiptSignedUrlResponse {
    url: string;
    expiresAt: Date;
    mimeType: string;
}
