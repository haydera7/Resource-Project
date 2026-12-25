"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paymentsConfig = void 0;
const config_1 = require("@nestjs/config");
exports.paymentsConfig = (0, config_1.registerAs)('payments', () => ({
    receiptMaxBytes: Number.parseInt(process.env.PAYMENT_RECEIPT_MAX_MB ?? '5', 10) *
        1024 *
        1024,
    rapidResubmissionThreshold: Number.parseInt(process.env.PAYMENT_RAPID_RESUBMISSION_THRESHOLD ?? '3', 10),
    rapidResubmissionWindowHours: Number.parseInt(process.env.PAYMENT_RAPID_RESUBMISSION_HOURS ?? '24', 10),
}));
//# sourceMappingURL=payments.config.js.map