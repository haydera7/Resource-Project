"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BankAccount = void 0;
const typeorm_1 = require("typeorm");
const base_entity_1 = require("../../../common/entities/base.entity");
const bank_account_enums_1 = require("../enums/bank-account.enums");
let BankAccount = class BankAccount extends base_entity_1.BaseEntity {
    bankName;
    institutionKey;
    holderName;
    accountNumber;
    type;
    status;
    instructions;
    deletedAt;
};
exports.BankAccount = BankAccount;
__decorate([
    (0, typeorm_1.Column)({ name: 'bank_name', type: 'varchar', length: 120 }),
    __metadata("design:type", String)
], BankAccount.prototype, "bankName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'institution_key', type: 'varchar', length: 120 }),
    __metadata("design:type", String)
], BankAccount.prototype, "institutionKey", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'holder_name', type: 'varchar', length: 150 }),
    __metadata("design:type", String)
], BankAccount.prototype, "holderName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'account_number', type: 'varchar', length: 30 }),
    __metadata("design:type", String)
], BankAccount.prototype, "accountNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: bank_account_enums_1.BankAccountType,
        enumName: 'bank_account_type_enum',
    }),
    __metadata("design:type", String)
], BankAccount.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: bank_account_enums_1.BankAccountStatus,
        enumName: 'bank_account_status_enum',
        default: bank_account_enums_1.BankAccountStatus.ACTIVE,
    }),
    __metadata("design:type", String)
], BankAccount.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], BankAccount.prototype, "instructions", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], BankAccount.prototype, "deletedAt", void 0);
exports.BankAccount = BankAccount = __decorate([
    (0, typeorm_1.Entity)('bank_accounts'),
    (0, typeorm_1.Index)('uq_bank_accounts_institution_number', ['institutionKey', 'accountNumber'], {
        unique: true,
        where: '"deleted_at" IS NULL',
    }),
    (0, typeorm_1.Index)('idx_bank_accounts_status', ['status'])
], BankAccount);
//# sourceMappingURL=bank-account.entity.js.map