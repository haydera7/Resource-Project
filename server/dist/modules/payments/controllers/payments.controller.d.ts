import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { ListAdminPaymentsQueryDto, RejectPaymentDto } from '../dto/payments.dto';
import { PaymentsService } from '../services/payments.service';
export declare class PaymentsController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
    findAll(query: ListAdminPaymentsQueryDto): Promise<import("../../../common/interfaces/paginated-response.interface").PaginatedResponse<import("../dto/payments.dto").AdminPaymentListItem>>;
    findOne(id: string): Promise<import("../dto/payments.dto").AdminPaymentDetailResponse>;
    getReceiptUrl(id: string): Promise<import("../dto/payments.dto").ReceiptSignedUrlResponse>;
    approve(admin: AuthenticatedUser, id: string): Promise<import("../dto/payments.dto").AdminPaymentDetailResponse>;
    reject(admin: AuthenticatedUser, id: string, dto: RejectPaymentDto): Promise<import("../dto/payments.dto").AdminPaymentDetailResponse>;
}
