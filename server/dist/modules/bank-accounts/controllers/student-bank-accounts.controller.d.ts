import { BankAccountsService } from '../services/bank-accounts.service';
export declare class StudentBankAccountsController {
    private readonly bankAccountsService;
    constructor(bankAccountsService: BankAccountsService);
    listActive(): Promise<import("../dto/bank-accounts.dto").StudentBankAccountResponse[]>;
}
