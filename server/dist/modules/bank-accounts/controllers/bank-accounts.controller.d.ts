import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { CreateBankAccountDto, ListBankAccountAuditLogsQueryDto, ListBankAccountsQueryDto, UpdateBankAccountDto } from '../dto/bank-accounts.dto';
import { BankAccountsService } from '../services/bank-accounts.service';
export declare class BankAccountsController {
    private readonly bankAccountsService;
    constructor(bankAccountsService: BankAccountsService);
    create(user: AuthenticatedUser, dto: CreateBankAccountDto): Promise<import("../entities/bank-account.entity").BankAccount>;
    findAll(query: ListBankAccountsQueryDto): Promise<import("../../../common/interfaces/paginated-response.interface").PaginatedResponse<import("../entities/bank-account.entity").BankAccount>>;
    findOne(id: string): Promise<import("../entities/bank-account.entity").BankAccount>;
    update(user: AuthenticatedUser, id: string, dto: UpdateBankAccountDto): Promise<import("../entities/bank-account.entity").BankAccount>;
    activate(user: AuthenticatedUser, id: string): Promise<import("../entities/bank-account.entity").BankAccount>;
    deactivate(user: AuthenticatedUser, id: string): Promise<import("../entities/bank-account.entity").BankAccount>;
    remove(user: AuthenticatedUser, id: string): Promise<{
        message: string;
    }>;
    listAuditLogs(id: string, query: ListBankAccountAuditLogsQueryDto): Promise<import("../../../common/interfaces/paginated-response.interface").PaginatedResponse<import("../entities/bank-account-audit-log.entity").BankAccountAuditLog>>;
}
