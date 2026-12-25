import { DataSource, Repository } from 'typeorm';
import { PaginatedResponse } from '../../../common/interfaces/paginated-response.interface';
import { DeletionGuardService } from '../../academic/deletion/deletion-guard.service';
import { BankAccountSnapshot, CreateBankAccountDto, ListBankAccountAuditLogsQueryDto, ListBankAccountsQueryDto, StudentBankAccountResponse, UpdateBankAccountDto } from '../dto/bank-accounts.dto';
import { BankAccountAuditLog } from '../entities/bank-account-audit-log.entity';
import { BankAccount } from '../entities/bank-account.entity';
import { BankAccountStatus } from '../enums/bank-account.enums';
export declare class BankAccountsService {
    private readonly dataSource;
    private readonly bankAccountsRepository;
    private readonly auditLogsRepository;
    private readonly deletionGuard;
    constructor(dataSource: DataSource, bankAccountsRepository: Repository<BankAccount>, auditLogsRepository: Repository<BankAccountAuditLog>, deletionGuard: DeletionGuardService);
    create(actorId: string, dto: CreateBankAccountDto): Promise<BankAccount>;
    findAllAdmin(query: ListBankAccountsQueryDto): Promise<PaginatedResponse<BankAccount>>;
    findOneAdmin(id: string): Promise<BankAccount>;
    update(actorId: string, id: string, dto: UpdateBankAccountDto): Promise<BankAccount>;
    setStatus(actorId: string, id: string, nextStatus: BankAccountStatus): Promise<BankAccount>;
    remove(actorId: string, id: string): Promise<{
        message: string;
    }>;
    listAuditLogs(bankAccountId: string, query: ListBankAccountAuditLogsQueryDto): Promise<PaginatedResponse<BankAccountAuditLog>>;
    listStudentActive(): Promise<StudentBankAccountResponse[]>;
    getActiveForPayment(id: string): Promise<BankAccount>;
    toSnapshot(account: BankAccount): BankAccountSnapshot;
    private assertUniqueInstitutionNumber;
    private recordAudit;
}
