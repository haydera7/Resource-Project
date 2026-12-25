import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { ListStudentExaminationsQueryDto } from '../dto/examinations.dto';
import { ExaminationsService } from '../services/examinations.service';
export declare class StudentExaminationsController {
    private readonly examinationsService;
    constructor(examinationsService: ExaminationsService);
    listYears(student: AuthenticatedUser): Promise<import("../dto/examinations.dto").ExamYearSummary[]>;
    listYearCourses(student: AuthenticatedUser, year: number): Promise<import("../dto/examinations.dto").ExamCourseSummary[]>;
    findAll(student: AuthenticatedUser, query: ListStudentExaminationsQueryDto): Promise<import("../../../common/interfaces/paginated-response.interface").PaginatedResponse<import("../dto/examinations.dto").StudentExaminationResponse>>;
    findOne(student: AuthenticatedUser, id: string): Promise<import("../dto/examinations.dto").StudentExaminationResponse>;
    access(student: AuthenticatedUser, id: string): Promise<import("../dto/examinations.dto").ExaminationAccessUrlResponse>;
}
