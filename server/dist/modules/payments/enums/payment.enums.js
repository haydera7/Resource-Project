"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentFlagSeverity = exports.PaymentFlagCode = exports.PaymentDecision = exports.PaymentStatus = void 0;
var PaymentStatus;
(function (PaymentStatus) {
    PaymentStatus["PENDING"] = "PENDING";
    PaymentStatus["APPROVED"] = "APPROVED";
    PaymentStatus["REJECTED"] = "REJECTED";
})(PaymentStatus || (exports.PaymentStatus = PaymentStatus = {}));
var PaymentDecision;
(function (PaymentDecision) {
    PaymentDecision["APPROVED"] = "APPROVED";
    PaymentDecision["REJECTED"] = "REJECTED";
})(PaymentDecision || (exports.PaymentDecision = PaymentDecision = {}));
var PaymentFlagCode;
(function (PaymentFlagCode) {
    PaymentFlagCode["DUPLICATE_RECEIPT"] = "DUPLICATE_RECEIPT";
    PaymentFlagCode["REFERENCE_PREVIOUSLY_REJECTED"] = "REFERENCE_PREVIOUSLY_REJECTED";
    PaymentFlagCode["RAPID_RESUBMISSION"] = "RAPID_RESUBMISSION";
})(PaymentFlagCode || (exports.PaymentFlagCode = PaymentFlagCode = {}));
var PaymentFlagSeverity;
(function (PaymentFlagSeverity) {
    PaymentFlagSeverity["LOW"] = "LOW";
    PaymentFlagSeverity["MEDIUM"] = "MEDIUM";
    PaymentFlagSeverity["HIGH"] = "HIGH";
})(PaymentFlagSeverity || (exports.PaymentFlagSeverity = PaymentFlagSeverity = {}));
//# sourceMappingURL=payment.enums.js.map