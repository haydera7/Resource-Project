"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const bank_account_entity_1 = require("../../modules/bank-accounts/entities/bank-account.entity");
const bank_account_enums_1 = require("../../modules/bank-accounts/enums/bank-account.enums");
const bank_account_helpers_1 = require("../../modules/bank-accounts/helpers/bank-account.helpers");
const data_source_1 = __importDefault(require("../data-source"));
const SAMPLE_BANK_ACCOUNTS = [
    {
        bankName: 'Commercial Bank of Ethiopia',
        holderName: 'Jimma University SRMS',
        accountNumber: '1000-0000-0001',
        type: bank_account_enums_1.BankAccountType.BANK,
        instructions: 'Include your full name and student email in the reason.',
    },
    {
        bankName: 'Awash Bank',
        holderName: 'Jimma University SRMS',
        accountNumber: '0132-0000-0002',
        type: bank_account_enums_1.BankAccountType.BANK,
        instructions: 'Keep the bank transfer receipt photo clear and readable.',
    },
    {
        bankName: 'Telebirr',
        holderName: 'Jimma University SRMS',
        accountNumber: '0900-000-003',
        type: bank_account_enums_1.BankAccountType.MOBILE_MONEY,
        instructions: 'Transfer to merchant wallet and upload the confirmation.',
    },
];
async function seedBankAccounts() {
    const logger = new common_1.Logger('SeedBankAccounts');
    const enabled = process.argv.includes('--sample') ||
        process.env.SEED_SAMPLE_BANK_ACCOUNTS === 'true';
    if (!enabled) {
        logger.log('Skipping sample bank accounts seed (pass --sample or set SEED_SAMPLE_BANK_ACCOUNTS=true).');
        return;
    }
    await data_source_1.default.initialize();
    try {
        const repo = data_source_1.default.getRepository(bank_account_entity_1.BankAccount);
        for (const item of SAMPLE_BANK_ACCOUNTS) {
            const institutionKey = (0, bank_account_helpers_1.normalizeInstitutionKey)(item.bankName);
            const existing = await repo
                .createQueryBuilder('ba')
                .where('ba.deletedAt IS NULL')
                .andWhere('ba.institutionKey = :institutionKey', { institutionKey })
                .andWhere('ba.accountNumber = :accountNumber', {
                accountNumber: item.accountNumber,
            })
                .getOne();
            if (existing)
                continue;
            await repo.save(repo.create({
                bankName: item.bankName,
                institutionKey,
                holderName: item.holderName,
                accountNumber: item.accountNumber,
                type: item.type,
                status: bank_account_enums_1.BankAccountStatus.ACTIVE,
                instructions: item.instructions,
            }));
            logger.log(`Seeded sample bank account: ${item.bankName}`);
        }
    }
    finally {
        await data_source_1.default.destroy();
    }
}
seedBankAccounts().catch((error) => {
    console.error('Failed to seed bank accounts:', error);
    process.exit(1);
});
//# sourceMappingURL=seed-bank-accounts.js.map