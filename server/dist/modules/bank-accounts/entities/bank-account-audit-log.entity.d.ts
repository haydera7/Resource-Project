import { User } from '../../users/entities/user.entity';
import { BankAccountAuditAction } from '../enums/bank-account.enums';
import { BankAccount } from './bank-account.entity';
export type BankAccountAuditChanges = Record<string, {
    before: unknown;
    after: unknown;
}>;
export declare class BankAccountAuditLog {
    id: string;
    bankAccountId: string;
    bankAccount: BankAccount;
    actorId: string;
    actor: User;
    action: BankAccountAuditAction;
    changes: BankAccountAuditChanges;
    createdAt: Date;
}
