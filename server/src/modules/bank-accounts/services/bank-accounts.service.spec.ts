import { ConflictException, NotFoundException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { DataSource, Repository } from 'typeorm';
import { DeletionGuardService } from '../../academic/deletion/deletion-guard.service';
import { CreateBankAccountDto } from '../dto/bank-accounts.dto';
import { BankAccountAuditLog } from '../entities/bank-account-audit-log.entity';
import { BankAccount } from '../entities/bank-account.entity';
import {
  BankAccountStatus,
  BankAccountType,
} from '../enums/bank-account.enums';
import { normalizeInstitutionKey } from '../helpers/bank-account.helpers';
import { BankAccountsService } from './bank-accounts.service';

describe('BankAccountsService & Helpers (unit)', () => {
  it('normalizes institutionKey consistently across spacing and casing', () => {
    expect(normalizeInstitutionKey('Commercial Bank of Ethiopia')).toBe(
      'commercial bank of ethiopia',
    );
    expect(normalizeInstitutionKey('  commercial   bank  of  ETHIOPIA ')).toBe(
      'commercial bank of ethiopia',
    );
  });

  it('validates accountNumber length, allowed chars, and plain-text instructions', async () => {
    const validDto = plainToInstance(CreateBankAccountDto, {
      bankName: '  Awash   Bank ',
      holderName: ' Jimma   University ',
      accountNumber: ' 0132-0000 1234 ',
      type: BankAccountType.BANK,
      instructions: 'Transfer with student ID',
    });
    expect(await validate(validDto)).toHaveLength(0);
    expect(validDto.bankName).toBe('Awash Bank');
    expect(validDto.accountNumber).toBe('0132-0000 1234');

    const badNumberDto = plainToInstance(CreateBankAccountDto, {
      bankName: 'Awash Bank',
      holderName: 'JU',
      accountNumber: '12!',
      type: BankAccountType.BANK,
    });
    const numErrors = await validate(badNumberDto);
    expect(numErrors.some((e) => e.property === 'accountNumber')).toBe(true);

    const htmlInstructionsDto = plainToInstance(CreateBankAccountDto, {
      bankName: 'Awash Bank',
      holderName: 'JU',
      accountNumber: '123456',
      type: BankAccountType.BANK,
      instructions: '<script>alert(1)</script>',
    });
    const instErrors = await validate(htmlInstructionsDto);
    expect(instErrors.some((e) => e.property === 'instructions')).toBe(true);
  });

  it('creates an immutable BankAccountSnapshot via toSnapshot()', () => {
    const service = new BankAccountsService(
      {} as DataSource,
      {} as Repository<BankAccount>,
      {} as Repository<BankAccountAuditLog>,
      {} as DeletionGuardService,
    );

    const account = {
      id: 'ba-1',
      bankName: 'Commercial Bank of Ethiopia',
      institutionKey: 'commercial bank of ethiopia',
      holderName: 'Jimma University SRMS',
      accountNumber: '1000-0000-1234',
      type: BankAccountType.BANK,
      instructions: 'Write student ID',
    } as BankAccount;

    const snap = service.toSnapshot(account);
    expect(snap.bankAccountId).toBe('ba-1');
    expect(snap.institutionKey).toBe('commercial bank of ethiopia');
    expect(snap.capturedAt).toBeDefined();
    expect(Object.isFrozen(snap)).toBe(true);
  });

  it('getActiveForPayment throws 404 for missing/deleted and 409 for inactive', async () => {
    const mockRepo = {
      findOne: jest.fn(),
    } as unknown as Repository<BankAccount>;

    const service = new BankAccountsService(
      {} as DataSource,
      mockRepo,
      {} as Repository<BankAccountAuditLog>,
      {} as DeletionGuardService,
    );

    (mockRepo.findOne as jest.Mock).mockResolvedValueOnce(null);
    await expect(service.getActiveForPayment('missing')).rejects.toThrow(
      NotFoundException,
    );

    (mockRepo.findOne as jest.Mock).mockResolvedValueOnce({
      id: 'ba-del',
      deletedAt: new Date(),
      status: BankAccountStatus.ACTIVE,
    });
    await expect(service.getActiveForPayment('ba-del')).rejects.toThrow(
      NotFoundException,
    );

    (mockRepo.findOne as jest.Mock).mockResolvedValueOnce({
      id: 'ba-inact',
      deletedAt: null,
      status: BankAccountStatus.INACTIVE,
    });
    await expect(service.getActiveForPayment('ba-inact')).rejects.toThrow(
      ConflictException,
    );
  });
});
