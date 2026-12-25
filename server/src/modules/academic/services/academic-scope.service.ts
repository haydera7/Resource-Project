import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../../../common/constants/roles.enum';
import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { Course } from '../entities/course.entity';
import { Department } from '../entities/department.entity';

@Injectable()
export class AcademicScopeService {
  constructor(
    @InjectRepository(Department)
    private readonly departmentsRepository: Repository<Department>,
    @InjectRepository(Course)
    private readonly coursesRepository: Repository<Course>,
  ) {}

  /**
   * Resolves the effective facultyId filter for list endpoints.
   * SUPER_ADMIN may filter by any facultyId (or none).
   * ADMIN is restricted to their assigned faculty; passing another facultyId throws 403.
   */
  resolveFacultyFilter(
    user: AuthenticatedUser,
    requestedFacultyId?: string,
  ): string | undefined {
    if (user.role === Role.SUPER_ADMIN) {
      return requestedFacultyId;
    }

    if (user.role === Role.ADMIN) {
      if (!user.facultyId) {
        throw new ForbiddenException('Admin has no assigned faculty');
      }
      if (requestedFacultyId && requestedFacultyId !== user.facultyId) {
        throw new ForbiddenException(
          'Admins may only access their assigned faculty',
        );
      }
      return user.facultyId;
    }

    throw new ForbiddenException('Insufficient permissions');
  }

  /**
   * Resolves the target facultyId on department creation.
   * ADMIN's facultyId is forced to their assigned faculty; a mismatching body value throws 403.
   */
  resolveFacultyForCreate(
    user: AuthenticatedUser,
    bodyFacultyId?: string,
  ): string {
    if (user.role === Role.SUPER_ADMIN) {
      if (!bodyFacultyId) {
        throw new ForbiddenException('facultyId is required');
      }
      return bodyFacultyId;
    }

    if (user.role === Role.ADMIN) {
      if (!user.facultyId) {
        throw new ForbiddenException('Admin has no assigned faculty');
      }
      if (bodyFacultyId && bodyFacultyId !== user.facultyId) {
        throw new ForbiddenException(
          'Admins cannot create records in another faculty',
        );
      }
      return user.facultyId;
    }

    throw new ForbiddenException('Insufficient permissions');
  }

  /**
   * Loads a department by ID and enforces faculty scope.
   * Uses 404 when an ADMIN targets a record in another faculty so cross-faculty
   * record IDs cannot be enumerated.
   */
  async resolveDepartmentAccess(
    user: AuthenticatedUser,
    departmentId: string,
  ): Promise<Department> {
    const department = await this.departmentsRepository.findOne({
      where: { id: departmentId },
    });

    if (!department) {
      throw new NotFoundException('Department not found');
    }

    if (user.role === Role.ADMIN && department.facultyId !== user.facultyId) {
      throw new NotFoundException('Department not found');
    }

    return department;
  }

  /**
   * Validates that an ADMIN cannot move a department to another faculty.
   */
  assertCanMoveDepartment(
    user: AuthenticatedUser,
    targetFacultyId: string,
  ): void {
    if (user.role === Role.SUPER_ADMIN) {
      return;
    }
    if (user.role === Role.ADMIN && targetFacultyId !== user.facultyId) {
      throw new ForbiddenException(
        'Admins cannot move a department to another faculty',
      );
    }
  }

  /**
   * Validates a departmentId provided explicitly in a course filter or create/update body.
   * Throws 404 if the department does not exist, or 403 if it belongs to another faculty/department.
   */
  async resolveDepartmentForCourseMutation(
    user: AuthenticatedUser,
    departmentId: string,
  ): Promise<Department> {
    const department = await this.departmentsRepository.findOne({
      where: { id: departmentId },
    });

    if (!department) {
      throw new NotFoundException('Department not found');
    }

    if (user.role === Role.ADMIN && department.facultyId !== user.facultyId) {
      throw new ForbiddenException(
        'Admins cannot manage courses in another faculty',
      );
    }

    return department;
  }

  /**
   * Resolves effective departmentId / facultyId constraints for listing courses.
   */
  async resolveCourseListScope(
    user: AuthenticatedUser,
    requestedDepartmentId?: string,
  ): Promise<{ facultyId?: string; departmentId?: string }> {
    if (user.role === Role.SUPER_ADMIN) {
      return { departmentId: requestedDepartmentId };
    }

    if (user.role === Role.ADMIN) {
      if (!user.facultyId) {
        throw new ForbiddenException('Admin has no assigned faculty');
      }
      if (requestedDepartmentId) {
        const dept = await this.departmentsRepository.findOne({
          where: { id: requestedDepartmentId },
        });
        if (!dept) {
          throw new NotFoundException('Department not found');
        }
        if (dept.facultyId !== user.facultyId) {
          throw new ForbiddenException(
            'Admins may only view courses within their assigned faculty',
          );
        }
      }
      return {
        facultyId: user.facultyId,
        departmentId: requestedDepartmentId,
      };
    }

    if (user.role === Role.STUDENT) {
      if (!user.departmentId) {
        throw new ForbiddenException('Student has no assigned department');
      }
      if (
        requestedDepartmentId &&
        requestedDepartmentId !== user.departmentId
      ) {
        throw new ForbiddenException(
          'Students may only view courses in their own department',
        );
      }
      return { departmentId: user.departmentId };
    }

    throw new ForbiddenException('Insufficient permissions');
  }

  /**
   * Loads a course with its parent department and enforces scope.
   * Uses 404 when an ADMIN probes a course in another faculty.
   */
  async resolveCourseAccess(
    user: AuthenticatedUser,
    courseId: string,
  ): Promise<Course> {
    const course = await this.coursesRepository.findOne({
      where: { id: courseId },
      relations: { department: true },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    if (
      user.role === Role.ADMIN &&
      course.department.facultyId !== user.facultyId
    ) {
      throw new NotFoundException('Course not found');
    }

    return course;
  }
}
