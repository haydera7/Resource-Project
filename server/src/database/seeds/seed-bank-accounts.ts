import { Logger } from '@nestjs/common';
import { BankAccount } from '../../modules/bank-accounts/entities/bank-account.entity';
import {
  BankAccountStatus,
  BankAccountType,
} from '../../modules/bank-accounts/enums/bank-account.enums';
import { normalizeInstitutionKey } from '../../modules/bank-accounts/helpers/bank-account.helpers';
import dataSource from '../data-source';

const SAMPLE_BANK_ACCOUNTS = [
  {
    bankName: 'Commercial Bank of Ethiopia',
    holderName: 'Jimma University SRMS',
    accountNumber: '1000-0000-0001',
    type: BankAccountType.BANK,
    instructions: 'Include your full name and student email in the reason.',
  },
  {
    bankName: 'Awash Bank',
    holderName: 'Jimma University SRMS',
    accountNumber: '0132-0000-0002',
    type: BankAccountType.BANK,
    instructions: 'Keep the bank transfer receipt photo clear and readable.',
  },
  {
    bankName: 'Telebirr',
    holderName: 'Jimma University SRMS',
    accountNumber: '0900-000-003',
    type: BankAccountType.MOBILE_MONEY,
    instructions: 'Transfer to merchant wallet and upload the confirmation.',
  },
];

async function seedBankAccounts(): Promise<void> {
  const logger = new Logger('SeedBankAccounts');
  const enabled =
    process.argv.includes('--sample') ||
    process.env.SEED_SAMPLE_BANK_ACCOUNTS === 'true';

  if (!enabled) {
    logger.log(
      'Skipping sample bank accounts seed (pass --sample or set SEED_SAMPLE_BANK_ACCOUNTS=true).',
    );
    return;
  }

  await dataSource.initialize();

  try {
    const repo = dataSource.getRepository(BankAccount);

    for (const item of SAMPLE_BANK_ACCOUNTS) {
      const institutionKey = normalizeInstitutionKey(item.bankName);
      const existing = await repo
        .createQueryBuilder('ba')
        .where('ba.deletedAt IS NULL')
        .andWhere('ba.institutionKey = :institutionKey', { institutionKey })
        .andWhere('ba.accountNumber = :accountNumber', {
          accountNumber: item.accountNumber,
        })
        .getOne();

      if (existing) continue;

      await repo.save(
        repo.create({
          bankName: item.bankName,
          institutionKey,
          holderName: item.holderName,
          accountNumber: item.accountNumber,
          type: item.type,
          status: BankAccountStatus.ACTIVE,
          instructions: item.instructions,
        }),
      );
      logger.log(`Seeded sample bank account: ${item.bankName}`);
    }
  } finally {
    await dataSource.destroy();
  }
}

seedBankAccounts().catch((error: unknown) => {
  console.error('Failed to seed bank accounts:', error);
  process.exit(1);
});
