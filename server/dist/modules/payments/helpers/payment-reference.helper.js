"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeTransactionReference = normalizeTransactionReference;
exports.computePaymentFlags = computePaymentFlags;
const payment_enums_1 = require("../enums/payment.enums");
function normalizeTransactionReference(raw) {
    return raw
        .trim()
        .replace(/[\s\-_/]/g, '')
        .toUpperCase();
}
function computePaymentFlags(input) {
    const flags = [];
    if (input.receiptMatch) {
        const sameStudent = input.receiptMatch.studentId === input.studentId;
        const isHigh = input.receiptMatch.status === payment_enums_1.PaymentStatus.PENDING ||
            input.receiptMatch.status === payment_enums_1.PaymentStatus.APPROVED;
        flags.push({
            code: payment_enums_1.PaymentFlagCode.DUPLICATE_RECEIPT,
            severity: isHigh ? payment_enums_1.PaymentFlagSeverity.HIGH : payment_enums_1.PaymentFlagSeverity.MEDIUM,
            detail: sameStudent
                ? `Same receipt image was previously uploaded by this student (${input.receiptMatch.status}).`
                : `Same receipt image was previously uploaded by another student (${input.receiptMatch.status}).`,
        });
    }
    if (input.rejectedRefMatch) {
        const sameStudent = input.rejectedRefMatch.studentId === input.studentId;
        flags.push({
            code: payment_enums_1.PaymentFlagCode.REFERENCE_PREVIOUSLY_REJECTED,
            severity: sameStudent
                ? payment_enums_1.PaymentFlagSeverity.MEDIUM
                : payment_enums_1.PaymentFlagSeverity.HIGH,
            detail: sameStudent
                ? 'This transaction reference was used on an earlier rejected payment by this student.'
                : 'This transaction reference was used on an earlier rejected payment by another student.',
        });
    }
    if (input.recentSubmissionCount >= input.rapidThreshold) {
        flags.push({
            code: payment_enums_1.PaymentFlagCode.RAPID_RESUBMISSION,
            severity: input.recentSubmissionCount >= input.rapidThreshold + 2
                ? payment_enums_1.PaymentFlagSeverity.MEDIUM
                : payment_enums_1.PaymentFlagSeverity.LOW,
            detail: `Student has submitted ${input.recentSubmissionCount + 1} payments within the last ${input.rapidWindowHours} hours.`,
        });
    }
    return flags;
}
//# sourceMappingURL=payment-reference.helper.js.map