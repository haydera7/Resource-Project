import { PaymentFlag, PaymentStatus } from '../enums/payment.enums';
export declare function normalizeTransactionReference(raw: string): string;
export interface ComputePaymentFlagsInput {
    studentId: string;
    receiptMatch: {
        studentId: string;
        status: PaymentStatus;
    } | null;
    rejectedRefMatch: {
        studentId: string;
    } | null;
    recentSubmissionCount: number;
    rapidThreshold: number;
    rapidWindowHours: number;
}
export declare function computePaymentFlags(input: ComputePaymentFlagsInput): PaymentFlag[];
