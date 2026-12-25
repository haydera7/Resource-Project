import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { ListStudentPaymentsQueryDto, SubmitPaymentDto } from '../dto/payments.dto';
import { PaymentsService } from '../services/payments.service';
export declare class StudentPaymentsController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
    submit(student: AuthenticatedUser, dto: SubmitPaymentDto, file?: Express.Multer.File, idempotencyKey?: string): Promise<import("../dto/payments.dto").StudentPaymentSubmissionResponse>;
    findAll(student: AuthenticatedUser, query: ListStudentPaymentsQueryDto): Promise<import("../../../common/interfaces/paginated-response.interface").PaginatedResponse<import("../dto/payments.dto").StudentPaymentHistoryItem>>;
    findOne(student: AuthenticatedUser, id: string): Promise<import("../dto/payments.dto").StudentPaymentHistoryItem>;
}
