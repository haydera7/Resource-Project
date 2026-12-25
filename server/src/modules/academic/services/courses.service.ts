import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { createPaginatedResponse } from '../../../common/helpers/pagination.helper';
import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { PaginatedResponse } from '../../../common/interfaces/paginated-response.interface';
import { DeletionGuardService } from '../deletion/deletion-guard.service';
import {
  CreateCourseDto,
  ListCoursesQueryDto,
  UpdateCourseDto,
} from '../dto/courses.dto';
import { Course } from '../entities/course.entity';
import { AcademicScopeService } from './academic-scope.service';

@Injectable()
export class CoursesService {
  constructor(
    @InjectRepository(Course)
    private readonly coursesRepository: Repository<Course>,
    private readonly scopeService: AcademicScopeService,
    private readonly deletionGuard: DeletionGuardService,
  ) {}

  async findAll(
    user: AuthenticatedUser,
    query: ListCoursesQueryDto,
  ): Promise<PaginatedResponse<Course>> {
    const scope = await this.scopeService.resolveCourseListScope(
      user,
      query.departmentId,
    );

    const qb = this.coursesRepository
      .createQueryBuilder('course')
      .innerJoin('course.department', 'dept');

    if (scope.facultyId) {
      qb.andWhere('dept.facultyId = :facultyId', {
        facultyId: scope.facultyId,
      });
    }

    if (scope.departmentId) {
      qb.andWhere('course.departmentId = :departmentId', {
        departmentId: scope.departmentId,
      });
    }

    const term = query.search?.trim();
    if (term) {
      qb.andWhere(
        new Brackets((sub) => {
          sub
            .where('course.name ILIKE :term', { term: `%${term}%` })
            .orWhere('course.code ILIKE :term', { term: `%${term}%` });
        }),
      );
    }

    qb.orderBy('course.code', 'ASC').skip(query.skip).take(query.limit);

    const [items, total] = await qb.getManyAndCount();
    return createPaginatedResponse(items, total, query);
  }

  async findOne(user: AuthenticatedUser, id: string): Promise<Course> {
    const course = await this.scopeService.resolveCourseAccess(user, id);
    return course;
  }

  async create(user: AuthenticatedUser, dto: CreateCourseDto): Promise<Course> {
    await this.scopeService.resolveDepartmentForCourseMutation(
      user,
      dto.departmentId,
    );

    const code = dto.code.trim();
    await this.assertCodeUniqueInDepartment(dto.departmentId, code);

    const course = this.coursesRepository.create({
      name: dto.name.trim(),
      code,
      description: dto.description?.trim() ?? null,
      departmentId: dto.departmentId,
    });

    return this.coursesRepository.save(course);
  }

  async update(
    user: AuthenticatedUser,
    id: string,
    dto: UpdateCourseDto,
  ): Promise<Course> {
    const course = await this.scopeService.resolveCourseAccess(user, id);

    let targetDepartmentId = course.departmentId;
    if (
      dto.departmentId !== undefined &&
      dto.departmentId !== course.departmentId
    ) {
      await this.scopeService.resolveDepartmentForCourseMutation(
        user,
        dto.departmentId,
      );
      targetDepartmentId = dto.departmentId;
    }

    const nextCode = dto.code !== undefined ? dto.code.trim() : course.code;
    await this.assertCodeUniqueInDepartment(targetDepartmentId, nextCode, id);

    course.departmentId = targetDepartmentId;
    if (dto.name !== undefined) {
      course.name = dto.name.trim();
    }
    course.code = nextCode;
    if (dto.description !== undefined) {
      course.description =
        dto.description === null ? null : dto.description.trim();
    }

    return this.coursesRepository.save(course);
  }

  async remove(
    user: AuthenticatedUser,
    id: string,
  ): Promise<{ message: string }> {
    const course = await this.scopeService.resolveCourseAccess(user, id);
    await this.deletionGuard.assertCanDelete('course', id);
    await this.coursesRepository.remove(course);
    return { message: 'Course deleted successfully' };
  }

  private async assertCodeUniqueInDepartment(
    departmentId: string,
    code: string,
    excludeId?: string,
  ): Promise<void> {
    const qb = this.coursesRepository
      .createQueryBuilder('course')
      .where('course.departmentId = :departmentId', { departmentId })
      .andWhere('LOWER(course.code) = LOWER(:code)', { code });

    if (excludeId) {
      qb.andWhere('course.id != :excludeId', { excludeId });
    }

    if (await qb.getExists()) {
      throw new ConflictException(
        `Course code "${code}" already exists in this department`,
      );
    }
  }
}
