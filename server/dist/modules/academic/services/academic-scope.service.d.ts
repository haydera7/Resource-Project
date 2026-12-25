import { Repository } from 'typeorm';
import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { Course } from '../entities/course.entity';
import { Department } from '../entities/department.entity';
export declare class AcademicScopeService {
    private readonly departmentsRepository;
    private readonly coursesRepository;
    constructor(departmentsRepository: Repository<Department>, coursesRepository: Repository<Course>);
    resolveFacultyFilter(user: AuthenticatedUser, requestedFacultyId?: string): string | undefined;
    resolveFacultyForCreate(user: AuthenticatedUser, bodyFacultyId?: string): string;
    resolveDepartmentAccess(user: AuthenticatedUser, departmentId: string): Promise<Department>;
    assertCanMoveDepartment(user: AuthenticatedUser, targetFacultyId: string): void;
    resolveDepartmentForCourseMutation(user: AuthenticatedUser, departmentId: string): Promise<Department>;
    resolveCourseListScope(user: AuthenticatedUser, requestedDepartmentId?: string): Promise<{
        facultyId?: string;
        departmentId?: string;
    }>;
    resolveCourseAccess(user: AuthenticatedUser, courseId: string): Promise<Course>;
}
