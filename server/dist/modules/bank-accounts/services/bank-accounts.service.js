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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BankAccountsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const pagination_helper_1 = require("../../../common/helpers/pagination.helper");
const deletion_guard_service_1 = require("../../academic/deletion/deletion-guard.service");
const bank_account_audit_log_entity_1 = require("../entities/bank-account-audit-log.entity");
const bank_account_entity_1 = require("../entities/bank-account.entity");
const bank_account_enums_1 = require("../enums/bank-account.enums");
const bank_account_helpers_1 = require("../helpers/bank-account.helpers");
let BankAccountsService = class BankAccountsService {
    dataSource;
    bankAccountsRepository;
    auditLogsRepository;
    deletionGuard;
    constructor(dataSource, bankAccountsRepository, auditLogsRepository, deletionGuard) {
        this.dataSource = dataSource;
        this.bankAccountsRepository = bankAccountsRepository;
        this.auditLogsRepository = auditLogsRepository;
        this.deletionGuard = deletionGuard;
    }
    async create(actorId, dto) {
        const bankName = (0, bank_account_helpers_1.normalizeBankText)(dto.bankName);
        const institutionKey = (0, bank_account_helpers_1.normalizeInstitutionKey)(bankName);
        const holderName = (0, bank_account_helpers_1.normalizeBankText)(dto.holderName);
        const accountNumber = (0, bank_account_helpers_1.normalizeAccountNumber)(dto.accountNumber);
        const instructions = dto.instructions?.trim() || null;
        if (instructions && (0, bank_account_helpers_1.containsMarkup)(instructions)) {
            throw new common_1.BadRequestException('Instructions must be plain text without HTML or markup tags');
        }
        await this.assertUniqueInstitutionNumber(institutionKey, accountNumber);
        return this.dataSource.transaction(async (manager) => {
            const account = manager.create(bank_account_entity_1.BankAccount, {
                bankName,
                institutionKey,
                holderName,
                accountNumber,
                type: dto.type,
                status: dto.status ?? bank_account_enums_1.BankAccountStatus.ACTIVE,
                instructions,
            });
            const saved = await manager.save(bank_account_entity_1.BankAccount, account);
            await this.recordAudit(manager, {
                bankAccountId: saved.id,
                actorId,
                action: bank_account_enums_1.BankAccountAuditAction.CREATED,
                changes: {
                    bankName: { before: null, after: saved.bankName },
                    institutionKey: { before: null, after: saved.institutionKey },
                    holderName: { before: null, after: saved.holderName },
                    accountNumber: { before: null, after: saved.accountNumber },
                    type: { before: null, after: saved.type },
                    status: { before: null, after: saved.status },
                    instructions: { before: null, after: saved.instructions },
                },
            });
            return saved;
        });
    }
    async findAllAdmin(query) {
        const qb = this.bankAccountsRepository
            .createQueryBuilder('ba')
            .where('ba.deletedAt IS NULL');
        if (query.status) {
            qb.andWhere('ba.status = :status', { status: query.status });
        }
        if (query.type) {
            qb.andWhere('ba.type = :type', { type: query.type });
        }
        const term = query.search?.trim();
        if (term) {
            qb.andWhere('(ba.bankName ILIKE :term OR ba.holderName ILIKE :term OR ba.accountNumber ILIKE :term)', { term: `%${term}%` });
        }
        qb.orderBy('ba.createdAt', 'DESC').skip(query.skip).take(query.limit);
        const [items, total] = await qb.getManyAndCount();
        return (0, pagination_helper_1.createPaginatedResponse)(items, total, query);
    }
    async findOneAdmin(id) {
        const account = await this.bankAccountsRepository.findOne({
            where: { id },
        });
        if (!account || account.deletedAt !== null) {
            throw new common_1.NotFoundException('Bank account not found');
        }
        return account;
    }
    async update(actorId, id, dto) {
        const account = await this.findOneAdmin(id);
        const nextBankName = dto.bankName !== undefined
            ? (0, bank_account_helpers_1.normalizeBankText)(dto.bankName)
            : account.bankName;
        const nextInstitutionKey = (0, bank_account_helpers_1.normalizeInstitutionKey)(nextBankName);
        const nextHolderName = dto.holderName !== undefined
            ? (0, bank_account_helpers_1.normalizeBankText)(dto.holderName)
            : account.holderName;
        const nextAccountNumber = dto.accountNumber !== undefined
            ? (0, bank_account_helpers_1.normalizeAccountNumber)(dto.accountNumber)
            : account.accountNumber;
        const nextType = dto.type ?? account.type;
        const nextInstructions = dto.instructions !== undefined
            ? dto.instructions?.trim() || null
            : account.instructions;
        if (nextInstructions && (0, bank_account_helpers_1.containsMarkup)(nextInstructions)) {
            throw new common_1.BadRequestException('Instructions must be plain text without HTML or markup tags');
        }
        if (nextInstitutionKey !== account.institutionKey ||
            nextAccountNumber !== account.accountNumber) {
            await this.assertUniqueInstitutionNumber(nextInstitutionKey, nextAccountNumber, account.id);
        }
        const changes = {};
        if (nextBankName !== account.bankName) {
            changes.bankName = { before: account.bankName, after: nextBankName };
        }
        if (nextInstitutionKey !== account.institutionKey) {
            changes.institutionKey = {
                before: account.institutionKey,
                after: nextInstitutionKey,
            };
        }
        if (nextHolderName !== account.holderName) {
            changes.holderName = {
                before: account.holderName,
                after: nextHolderName,
            };
        }
        if (nextAccountNumber !== account.accountNumber) {
            changes.accountNumber = {
                before: account.accountNumber,
                after: nextAccountNumber,
            };
        }
        if (nextType !== account.type) {
            changes.type = { before: account.type, after: nextType };
        }
        if (nextInstructions !== account.instructions) {
            changes.instructions = {
                before: account.instructions,
                after: nextInstructions,
            };
        }
        if (Object.keys(changes).length === 0) {
            return account;
        }
        return this.dataSource.transaction(async (manager) => {
            account.bankName = nextBankName;
            account.institutionKey = nextInstitutionKey;
            account.holderName = nextHolderName;
            account.accountNumber = nextAccountNumber;
            account.type = nextType;
            account.instructions = nextInstructions;
            const saved = await manager.save(bank_account_entity_1.BankAccount, account);
            await this.recordAudit(manager, {
                bankAccountId: saved.id,
                actorId,
                action: bank_account_enums_1.BankAccountAuditAction.UPDATED,
                changes,
            });
            return saved;
        });
    }
    async setStatus(actorId, id, nextStatus) {
        const account = await this.findOneAdmin(id);
        if (account.status === nextStatus) {
            return account;
        }
        const prevStatus = account.status;
        return this.dataSource.transaction(async (manager) => {
            account.status = nextStatus;
            const saved = await manager.save(bank_account_entity_1.BankAccount, account);
            await this.recordAudit(manager, {
                bankAccountId: saved.id,
                actorId,
                action: nextStatus === bank_account_enums_1.BankAccountStatus.ACTIVE
                    ? bank_account_enums_1.BankAccountAuditAction.ACTIVATED
                    : bank_account_enums_1.BankAccountAuditAction.DEACTIVATED,
                changes: {
                    status: { before: prevStatus, after: nextStatus },
                },
            });
            return saved;
        });
    }
    async remove(actorId, id) {
        const account = await this.findOneAdmin(id);
        await this.deletionGuard.assertCanDelete('bank_account', id);
        await this.dataSource.transaction(async (manager) => {
            await manager.softDelete(bank_account_entity_1.BankAccount, { id: account.id });
            await this.recordAudit(manager, {
                bankAccountId: account.id,
                actorId,
                action: bank_account_enums_1.BankAccountAuditAction.DELETED,
                changes: {
                    deletedAt: { before: null, after: new Date().toISOString() },
                },
            });
        });
        return { message: 'Bank account deleted successfully' };
    }
    async listAuditLogs(bankAccountId, query) {
        await this.findOneAdmin(bankAccountId);
        const [items, total] = await this.auditLogsRepository.findAndCount({
            where: { bankAccountId },
            order: { createdAt: 'DESC' },
            skip: query.skip,
            take: query.limit,
        });
        return (0, pagination_helper_1.createPaginatedResponse)(items, total, query);
    }
    async listStudentActive() {
        const accounts = await this.bankAccountsRepository
            .createQueryBuilder('ba')
            .where('ba.deletedAt IS NULL')
            .andWhere('ba.status = :status', { status: bank_account_enums_1.BankAccountStatus.ACTIVE })
            .orderBy('ba.bankName', 'ASC')
            .addOrderBy('ba.createdAt', 'ASC')
            .getMany();
        return accounts.map((a) => ({
            id: a.id,
            bankName: a.bankName,
            holderName: a.holderName,
            accountNumber: a.accountNumber,
            type: a.type,
            instructions: a.instructions,
        }));
    }
    async getActiveForPayment(id) {
        const account = await this.bankAccountsRepository.findOne({
            where: { id },
        });
        if (!account || account.deletedAt !== null) {
            throw new common_1.NotFoundException('Receiving bank account not found');
        }
        if (account.status !== bank_account_enums_1.BankAccountStatus.ACTIVE) {
            throw new common_1.ConflictException('Receiving bank account is currently inactive and cannot accept new payments');
        }
        return account;
    }
    toSnapshot(account) {
        return Object.freeze({
            bankAccountId: account.id,
            bankName: account.bankName,
            institutionKey: account.institutionKey,
            holderName: account.holderName,
            accountNumber: account.accountNumber,
            type: account.type,
            instructions: account.instructions,
            capturedAt: new Date().toISOString(),
        });
    }
    async assertUniqueInstitutionNumber(institutionKey, accountNumber, excludeId) {
        const qb = this.bankAccountsRepository
            .createQueryBuilder('ba')
            .where('ba.deletedAt IS NULL')
            .andWhere('ba.institutionKey = :institutionKey', { institutionKey })
            .andWhere('ba.accountNumber = :accountNumber', { accountNumber });
        if (excludeId) {
            qb.andWhere('ba.id != :excludeId', { excludeId });
        }
        const existing = await qb.getOne();
        if (existing) {
            throw new common_1.ConflictException(`An account with number "${accountNumber}" already exists for this institution`);
        }
    }
    async recordAudit(manager, input) {
        const log = manager.create(bank_account_audit_log_entity_1.BankAccountAuditLog, {
            bankAccountId: input.bankAccountId,
            actorId: input.actorId,
            action: input.action,
            changes: input.changes,
        });
        await manager.save(bank_account_audit_log_entity_1.BankAccountAuditLog, log);
    }
};
exports.BankAccountsService = BankAccountsService;
exports.BankAccountsService = BankAccountsService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(bank_account_entity_1.BankAccount)),
    __param(2, (0, typeorm_1.InjectRepository)(bank_account_audit_log_entity_1.BankAccountAuditLog)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        typeorm_2.Repository,
        typeorm_2.Repository,
        deletion_guard_service_1.DeletionGuardService])
], BankAccountsService);
//# sourceMappingURL=bank-accounts.service.js.map