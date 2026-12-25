"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BankAccountAuditAction = exports.BankAccountStatus = exports.BankAccountType = void 0;
var BankAccountType;
(function (BankAccountType) {
    BankAccountType["BANK"] = "BANK";
    BankAccountType["MOBILE_MONEY"] = "MOBILE_MONEY";
    BankAccountType["OTHER"] = "OTHER";
})(BankAccountType || (exports.BankAccountType = BankAccountType = {}));
var BankAccountStatus;
(function (BankAccountStatus) {
    BankAccountStatus["ACTIVE"] = "ACTIVE";
    BankAccountStatus["INACTIVE"] = "INACTIVE";
})(BankAccountStatus || (exports.BankAccountStatus = BankAccountStatus = {}));
var BankAccountAuditAction;
(function (BankAccountAuditAction) {
    BankAccountAuditAction["CREATED"] = "CREATED";
    BankAccountAuditAction["UPDATED"] = "UPDATED";
    BankAccountAuditAction["ACTIVATED"] = "ACTIVATED";
    BankAccountAuditAction["DEACTIVATED"] = "DEACTIVATED";
    BankAccountAuditAction["DELETED"] = "DELETED";
})(BankAccountAuditAction || (exports.BankAccountAuditAction = BankAccountAuditAction = {}));
//# sourceMappingURL=bank-account.enums.js.map