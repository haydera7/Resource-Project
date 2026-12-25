"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeBankText = normalizeBankText;
exports.normalizeInstitutionKey = normalizeInstitutionKey;
exports.normalizeAccountNumber = normalizeAccountNumber;
exports.containsMarkup = containsMarkup;
function normalizeBankText(value) {
    return value.trim().replace(/\s+/g, ' ');
}
function normalizeInstitutionKey(bankName) {
    return normalizeBankText(bankName).toLowerCase();
}
function normalizeAccountNumber(value) {
    return normalizeBankText(value);
}
function containsMarkup(value) {
    return /[<>]/.test(value);
}
//# sourceMappingURL=bank-account.helpers.js.map