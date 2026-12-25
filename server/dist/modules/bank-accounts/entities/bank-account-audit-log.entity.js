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
exports.BankAccountAuditLog = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../users/entities/user.entity");
const bank_account_enums_1 = require("../enums/bank-account.enums");
const bank_account_entity_1 = require("./bank-account.entity");
let BankAccountAuditLog = class BankAccountAuditLog {
    id;
    bankAccountId;
    bankAccount;
    actorId;
    actor;
    action;
    changes;
    createdAt;
};
exports.BankAccountAuditLog = BankAccountAuditLog;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], BankAccountAuditLog.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'bank_account_id', type: 'uuid' }),
    __metadata("design:type", String)
], BankAccountAuditLog.prototype, "bankAccountId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => bank_account_entity_1.BankAccount, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'bank_account_id' }),
    __metadata("design:type", bank_account_entity_1.BankAccount)
], BankAccountAuditLog.prototype, "bankAccount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'actor_id', type: 'uuid' }),
    __metadata("design:type", String)
], BankAccountAuditLog.prototype, "actorId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'actor_id' }),
    __metadata("design:type", user_entity_1.User)
], BankAccountAuditLog.prototype, "actor", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: bank_account_enums_1.BankAccountAuditAction,
        enumName: 'bank_account_audit_action_enum',
    }),
    __metadata("design:type", String)
], BankAccountAuditLog.prototype, "action", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb' }),
    __metadata("design:type", Object)
], BankAccountAuditLog.prototype, "changes", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], BankAccountAuditLog.prototype, "createdAt", void 0);
exports.BankAccountAuditLog = BankAccountAuditLog = __decorate([
    (0, typeorm_1.Entity)('bank_account_audit_logs'),
    (0, typeorm_1.Index)('idx_bank_account_audit_account_created', ['bankAccountId', 'createdAt'])
], BankAccountAuditLog);
//# sourceMappingURL=bank-account-audit-log.entity.js.map