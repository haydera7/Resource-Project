import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { createPaginatedResponse } from '../../../common/helpers/pagination.helper';
import { PaginatedResponse } from '../../../common/interfaces/paginated-response.interface';
import { DeletionGuardService } from '../../academic/deletion/deletion-guard.service';
import {
  BankAccountSnapshot,
  CreateBankAccountDto,
  ListBankAccountAuditLogsQueryDto,
  ListBankAccountsQueryDto,
  StudentBankAccountResponse,
  UpdateBankAccountDto,
} from '../dto/bank-accounts.dto';
import {
  BankAccountAuditChanges,
  BankAccountAuditLog,
} from '../entities/bank-account-audit-log.entity';
import { BankAccount } from '../entities/bank-account.entity';
import {
  BankAccountAuditAction,
  BankAccountStatus,
} from '../enums/bank-account.enums';
import {
  containsMarkup,
  normalizeAccountNumber,
  normalizeBankText,
  normalizeInstitutionKey,
} from '../helpers/bank-account.helpers';

@Injectable()
export class BankAccountsService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(BankAccount)
    private readonly bankAccountsRepository: Repository<BankAccount>,
    @InjectRepository(BankAccountAuditLog)
    private readonly auditLogsRepository: Repository<BankAccountAuditLog>,
    private readonly deletionGuard: DeletionGuardService,
  ) {}

  async create(
    actorId: string,
    dto: CreateBankAccountDto,
  ): Promise<BankAccount> {
    const bankName = normalizeBankText(dto.bankName);
    const institutionKey = normalizeInstitutionKey(bankName);
    const holderName = normalizeBankText(dto.holderName);
    const accountNumber = normalizeAccountNumber(dto.accountNumber);
    const instructions = dto.instructions?.trim() || null;

    if (instructions && containsMarkup(instructions)) {
      throw new BadRequestException(
        'Instructions must be plain text without HTML or markup tags',
      );
    }

    await this.assertUniqueInstitutionNumber(institutionKey, accountNumber);

    return this.dataSource.transaction(async (manager) => {
      const account = manager.create(BankAccount, {
        bankName,
        institutionKey,
        holderName,
        accountNumber,
        type: dto.type,
        status: dto.status ?? BankAccountStatus.ACTIVE,
        instructions,
      });
      const saved = await manager.save(BankAccount, account);

      await this.recordAudit(manager, {
        bankAccountId: saved.id,
        actorId,
        action: BankAccountAuditAction.CREATED,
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

  async findAllAdmin(
    query: ListBankAccountsQueryDto,
  ): Promise<PaginatedResponse<BankAccount>> {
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
      qb.andWhere(
        '(ba.bankName ILIKE :term OR ba.holderName ILIKE :term OR ba.accountNumber ILIKE :term)',
        { term: `%${term}%` },
      );
    }

    qb.orderBy('ba.createdAt', 'DESC').skip(query.skip).take(query.limit);

    const [items, total] = await qb.getManyAndCount();
    return createPaginatedResponse(items, total, query);
  }

  async findOneAdmin(id: string): Promise<BankAccount> {
    const account = await this.bankAccountsRepository.findOne({
      where: { id },
    });
    if (!account || account.deletedAt !== null) {
      throw new NotFoundException('Bank account not found');
    }
    return account;
  }

  async update(
    actorId: string,
    id: string,
    dto: UpdateBankAccountDto,
  ): Promise<BankAccount> {
    const account = await this.findOneAdmin(id);

    const nextBankName =
      dto.bankName !== undefined
        ? normalizeBankText(dto.bankName)
        : account.bankName;
    const nextInstitutionKey = normalizeInstitutionKey(nextBankName);
    const nextHolderName =
      dto.holderName !== undefined
        ? normalizeBankText(dto.holderName)
        : account.holderName;
    const nextAccountNumber =
      dto.accountNumber !== undefined
        ? normalizeAccountNumber(dto.accountNumber)
        : account.accountNumber;
    const nextType = dto.type ?? account.type;
    const nextInstructions =
      dto.instructions !== undefined
        ? dto.instructions?.trim() || null
        : account.instructions;

    if (nextInstructions && containsMarkup(nextInstructions)) {
      throw new BadRequestException(
        'Instructions must be plain text without HTML or markup tags',
      );
    }

    if (
      nextInstitutionKey !== account.institutionKey ||
      nextAccountNumber !== account.accountNumber
    ) {
      await this.assertUniqueInstitutionNumber(
        nextInstitutionKey,
        nextAccountNumber,
        account.id,
      );
    }

    const changes: BankAccountAuditChanges = {};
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

      const saved = await manager.save(BankAccount, account);
      await this.recordAudit(manager, {
        bankAccountId: saved.id,
        actorId,
        action: BankAccountAuditAction.UPDATED,
        changes,
      });
      return saved;
    });
  }

  async setStatus(
    actorId: string,
    id: string,
    nextStatus: BankAccountStatus,
  ): Promise<BankAccount> {
    const account = await this.findOneAdmin(id);
    if (account.status === nextStatus) {
      return account;
    }

    const prevStatus = account.status;
    return this.dataSource.transaction(async (manager) => {
      account.status = nextStatus;
      const saved = await manager.save(BankAccount, account);

      await this.recordAudit(manager, {
        bankAccountId: saved.id,
        actorId,
        action:
          nextStatus === BankAccountStatus.ACTIVE
            ? BankAccountAuditAction.ACTIVATED
            : BankAccountAuditAction.DEACTIVATED,
        changes: {
          status: { before: prevStatus, after: nextStatus },
        },
      });
      return saved;
    });
  }

  async remove(actorId: string, id: string): Promise<{ message: string }> {
    const account = await this.findOneAdmin(id);
    await this.deletionGuard.assertCanDelete('bank_account', id);

    await this.dataSource.transaction(async (manager) => {
      await manager.softDelete(BankAccount, { id: account.id });
      await this.recordAudit(manager, {
        bankAccountId: account.id,
        actorId,
        action: BankAccountAuditAction.DELETED,
        changes: {
          deletedAt: { before: null, after: new Date().toISOString() },
        },
      });
    });

    return { message: 'Bank account deleted successfully' };
  }

  async listAuditLogs(
    bankAccountId: string,
    query: ListBankAccountAuditLogsQueryDto,
  ): Promise<PaginatedResponse<BankAccountAuditLog>> {
    await this.findOneAdmin(bankAccountId);

    const [items, total] = await this.auditLogsRepository.findAndCount({
      where: { bankAccountId },
      order: { createdAt: 'DESC' },
      skip: query.skip,
      take: query.limit,
    });

    return createPaginatedResponse(items, total, query);
  }

  async listStudentActive(): Promise<StudentBankAccountResponse[]> {
    const accounts = await this.bankAccountsRepository
      .createQueryBuilder('ba')
      .where('ba.deletedAt IS NULL')
      .andWhere('ba.status = :status', { status: BankAccountStatus.ACTIVE })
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

  /**
   * Used by the Payments module when submitting a payment.
   * Throws 404 if missing/soft-deleted, or 409 if inactive.
   */
  async getActiveForPayment(id: string): Promise<BankAccount> {
    const account = await this.bankAccountsRepository.findOne({
      where: { id },
    });
    if (!account || account.deletedAt !== null) {
      throw new NotFoundException('Receiving bank account not found');
    }
    if (account.status !== BankAccountStatus.ACTIVE) {
      throw new ConflictException(
        'Receiving bank account is currently inactive and cannot accept new payments',
      );
    }
    return account;
  }

  toSnapshot(account: BankAccount): BankAccountSnapshot {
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

  private async assertUniqueInstitutionNumber(
    institutionKey: string,
    accountNumber: string,
    excludeId?: string,
  ): Promise<void> {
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
      throw new ConflictException(
        `An account with number "${accountNumber}" already exists for this institution`,
      );
    }
  }

  private async recordAudit(
    manager: EntityManager,
    input: {
      bankAccountId: string;
      actorId: string;
      action: BankAccountAuditAction;
      changes: BankAccountAuditChanges;
    },
  ): Promise<void> {
    const log = manager.create(BankAccountAuditLog, {
      bankAccountId: input.bankAccountId,
      actorId: input.actorId,
      action: input.action,
      changes: input.changes,
    });
    await manager.save(BankAccountAuditLog, log);
  }
}
