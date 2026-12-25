export declare enum PaymentStatus {
    PENDING = "PENDING",
    APPROVED = "APPROVED",
    REJECTED = "REJECTED"
}
export declare enum PaymentDecision {
    APPROVED = "APPROVED",
    REJECTED = "REJECTED"
}
export declare enum PaymentFlagCode {
    DUPLICATE_RECEIPT = "DUPLICATE_RECEIPT",
    REFERENCE_PREVIOUSLY_REJECTED = "REFERENCE_PREVIOUSLY_REJECTED",
    RAPID_RESUBMISSION = "RAPID_RESUBMISSION"
}
export declare enum PaymentFlagSeverity {
    LOW = "LOW",
    MEDIUM = "MEDIUM",
    HIGH = "HIGH"
}
export interface PaymentFlag {
    code: PaymentFlagCode;
    severity: PaymentFlagSeverity;
    detail: string;
}
export interface PaymentPlanSnapshot {
    name: string;
    price: number;
    currency: string;
    durationDays: number;
}
