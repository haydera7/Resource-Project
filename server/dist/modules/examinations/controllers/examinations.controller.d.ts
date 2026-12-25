import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { CreateExaminationDto, ListAdminExaminationsQueryDto, UpdateExaminationDto } from '../dto/examinations.dto';
import { ExaminationsService } from '../services/examinations.service';
export declare class ExaminationsController {
    private readonly examinationsService;
    constructor(examinationsService: ExaminationsService);
    create(user: AuthenticatedUser, dto: CreateExaminationDto, file: Express.Multer.File | undefined): Promise<import("../dto/examinations.dto").AdminExaminationResponse>;
    findAll(user: AuthenticatedUser, query: ListAdminExaminationsQueryDto): Promise<import("../../../common/interfaces/paginated-response.interface").PaginatedResponse<import("../dto/examinations.dto").AdminExaminationResponse>>;
    findOne(user: AuthenticatedUser, id: string): Promise<import("../dto/examinations.dto").AdminExaminationResponse>;
    update(user: AuthenticatedUser, id: string, dto: UpdateExaminationDto): Promise<import("../dto/examinations.dto").AdminExaminationResponse>;
    replaceFile(user: AuthenticatedUser, id: string, file: Express.Multer.File | undefined): Promise<import("../dto/examinations.dto").AdminExaminationResponse>;
    retryConversion(user: AuthenticatedUser, id: string): Promise<import("../dto/examinations.dto").AdminExaminationResponse>;
    previewUrl(user: AuthenticatedUser, id: string): Promise<import("../dto/examinations.dto").ExaminationAccessUrlResponse>;
    remove(user: AuthenticatedUser, id: string): Promise<{
        message: string;
    }>;
}
