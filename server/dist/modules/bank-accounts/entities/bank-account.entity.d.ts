import { BaseEntity } from '../../../common/entities/base.entity';
import { BankAccountStatus, BankAccountType } from '../enums/bank-account.enums';
export declare class BankAccount extends BaseEntity {
    bankName: string;
    institutionKey: string;
    holderName: string;
    accountNumber: string;
    type: BankAccountType;
    status: BankAccountStatus;
    instructions: string | null;
    deletedAt: Date | null;
}
