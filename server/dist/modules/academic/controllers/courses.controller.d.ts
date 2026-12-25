import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { CreateCourseDto, ListCoursesQueryDto, UpdateCourseDto } from '../dto/courses.dto';
import { CoursesService } from '../services/courses.service';
export declare class CoursesController {
    private readonly coursesService;
    constructor(coursesService: CoursesService);
    findAll(user: AuthenticatedUser, query: ListCoursesQueryDto): Promise<import("../../../common/interfaces/paginated-response.interface").PaginatedResponse<import("../entities/course.entity").Course>>;
    findOne(user: AuthenticatedUser, id: string): Promise<import("../entities/course.entity").Course>;
    create(user: AuthenticatedUser, dto: CreateCourseDto): Promise<import("../entities/course.entity").Course>;
    update(user: AuthenticatedUser, id: string, dto: UpdateCourseDto): Promise<import("../entities/course.entity").Course>;
    remove(user: AuthenticatedUser, id: string): Promise<{
        message: string;
    }>;
}
