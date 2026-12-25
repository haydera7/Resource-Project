import { Repository } from 'typeorm';
import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { PaginatedResponse } from '../../../common/interfaces/paginated-response.interface';
import { DeletionGuardService } from '../deletion/deletion-guard.service';
import { CreateCourseDto, ListCoursesQueryDto, UpdateCourseDto } from '../dto/courses.dto';
import { Course } from '../entities/course.entity';
import { AcademicScopeService } from './academic-scope.service';
export declare class CoursesService {
    private readonly coursesRepository;
    private readonly scopeService;
    private readonly deletionGuard;
    constructor(coursesRepository: Repository<Course>, scopeService: AcademicScopeService, deletionGuard: DeletionGuardService);
    findAll(user: AuthenticatedUser, query: ListCoursesQueryDto): Promise<PaginatedResponse<Course>>;
    findOne(user: AuthenticatedUser, id: string): Promise<Course>;
    create(user: AuthenticatedUser, dto: CreateCourseDto): Promise<Course>;
    update(user: AuthenticatedUser, id: string, dto: UpdateCourseDto): Promise<Course>;
    remove(user: AuthenticatedUser, id: string): Promise<{
        message: string;
    }>;
    private assertCodeUniqueInDepartment;
}
