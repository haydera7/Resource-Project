import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { createPaginatedResponse } from '../../../common/helpers/pagination.helper';
import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { PaginatedResponse } from '../../../common/interfaces/paginated-response.interface';
import { DeletionGuardService } from '../deletion/deletion-guard.service';
import {
  CreateDepartmentDto,
  DepartmentResponse,
  ListDepartmentsQueryDto,
  UpdateDepartmentDto,
} from '../dto/departments.dto';
import { Department } from '../entities/department.entity';
import { Faculty } from '../entities/faculty.entity';
import { AcademicScopeService } from './academic-scope.service';

@Injectable()
export class DepartmentsService {
  constructor(
    @InjectRepository(Department)
    private readonly departmentsRepository: Repository<Department>,
    @InjectRepository(Faculty)
    private readonly facultiesRepository: Repository<Faculty>,
    private readonly scopeService: AcademicScopeService,
    private readonly deletionGuard: DeletionGuardService,
  ) {}

  private toResponse(dept: Department, courseCount = 0): DepartmentResponse {
    return {
      id: dept.id,
      name: dept.name,
      code: dept.code,
      facultyId: dept.facultyId,
      courseCount,
      createdAt: dept.createdAt,
      updatedAt: dept.updatedAt,
    };
  }

  async findAll(
    user: AuthenticatedUser,
    query: ListDepartmentsQueryDto,
  ): Promise<PaginatedResponse<DepartmentResponse>> {
    const effectiveFacultyId = this.scopeService.resolveFacultyFilter(
      user,
      query.facultyId,
    );

    const qb = this.departmentsRepository
      .createQueryBuilder('dept')
      .addSelect(
        '(SELECT COUNT(*)::int FROM courses c WHERE c.department_id = dept.id)',
        'courseCount',
      );

    if (effectiveFacultyId) {
      qb.andWhere('dept.facultyId = :facultyId', {
        facultyId: effectiveFacultyId,
      });
    }

    const term = query.search?.trim();
    if (term) {
      qb.andWhere(
        new Brackets((sub) => {
          sub
            .where('dept.name ILIKE :term', { term: `%${term}%` })
            .orWhere('dept.code ILIKE :term', { term: `%${term}%` });
        }),
      );
    }

    const total = await qb.getCount();
    const { entities, raw } = await qb
      .orderBy('dept.name', 'ASC')
      .skip(query.skip)
      .take(query.limit)
      .getRawAndEntities<{ courseCount: number }>();

    const items = entities.map((d, index) =>
      this.toResponse(d, Number(raw[index]?.courseCount ?? 0)),
    );

    return createPaginatedResponse(items, total, query);
  }

  async findOne(
    user: AuthenticatedUser,
    id: string,
  ): Promise<DepartmentResponse> {
    await this.scopeService.resolveDepartmentAccess(user, id);

    const { entities, raw } = await this.departmentsRepository
      .createQueryBuilder('dept')
      .addSelect(
        '(SELECT COUNT(*)::int FROM courses c WHERE c.department_id = dept.id)',
        'courseCount',
      )
      .where('dept.id = :id', { id })
      .getRawAndEntities<{ courseCount: number }>();

    const dept = entities[0];
    if (!dept) {
      throw new NotFoundException('Department not found');
    }

    return this.toResponse(dept, Number(raw[0]?.courseCount ?? 0));
  }

  async create(
    user: AuthenticatedUser,
    dto: CreateDepartmentDto,
  ): Promise<DepartmentResponse> {
    const facultyId = this.scopeService.resolveFacultyForCreate(
      user,
      dto.facultyId,
    );

    const facultyExists = await this.facultiesRepository.exists({
      where: { id: facultyId },
    });
    if (!facultyExists) {
      throw new NotFoundException('Faculty not found');
    }

    const name = dto.name.trim();
    const code = dto.code?.trim() || null;

    await this.assertUniqueInFaculty(facultyId, name, code);

    const dept = this.departmentsRepository.create({
      name,
      code,
      facultyId,
    });

    const saved = await this.departmentsRepository.save(dept);
    return this.toResponse(saved);
  }

  async update(
    user: AuthenticatedUser,
    id: string,
    dto: UpdateDepartmentDto,
  ): Promise<DepartmentResponse> {
    const dept = await this.scopeService.resolveDepartmentAccess(user, id);

    let targetFacultyId = dept.facultyId;
    if (dto.facultyId !== undefined && dto.facultyId !== dept.facultyId) {
      this.scopeService.assertCanMoveDepartment(user, dto.facultyId);
      const facultyExists = await this.facultiesRepository.exists({
        where: { id: dto.facultyId },
      });
      if (!facultyExists) {
        throw new NotFoundException('Target faculty not found');
      }
      targetFacultyId = dto.facultyId;
    }

    const nextName = dto.name !== undefined ? dto.name.trim() : dept.name;
    const nextCode =
      dto.code !== undefined
        ? dto.code === null
          ? null
          : dto.code.trim() || null
        : dept.code;

    await this.assertUniqueInFaculty(targetFacultyId, nextName, nextCode, id);

    dept.facultyId = targetFacultyId;
    dept.name = nextName;
    dept.code = nextCode;

    await this.departmentsRepository.save(dept);
    return this.findOne(user, id);
  }

  async remove(
    user: AuthenticatedUser,
    id: string,
  ): Promise<{ message: string }> {
    const dept = await this.scopeService.resolveDepartmentAccess(user, id);
    await this.deletionGuard.assertCanDelete('department', id);
    await this.departmentsRepository.remove(dept);
    return { message: 'Department deleted successfully' };
  }

  private async assertUniqueInFaculty(
    facultyId: string,
    name: string,
    code: string | null,
    excludeId?: string,
  ): Promise<void> {
    const nameQb = this.departmentsRepository
      .createQueryBuilder('dept')
      .where('dept.facultyId = :facultyId', { facultyId })
      .andWhere('LOWER(dept.name) = LOWER(:name)', { name });

    if (excludeId) {
      nameQb.andWhere('dept.id != :excludeId', { excludeId });
    }

    if (await nameQb.getExists()) {
      throw new ConflictException(
        `Department "${name}" already exists in this faculty`,
      );
    }

    if (code) {
      const codeQb = this.departmentsRepository
        .createQueryBuilder('dept')
        .where('dept.facultyId = :facultyId', { facultyId })
        .andWhere('LOWER(dept.code) = LOWER(:code)', { code });

      if (excludeId) {
        codeQb.andWhere('dept.id != :excludeId', { excludeId });
      }

      if (await codeQb.getExists()) {
        throw new ConflictException(
          `Department code "${code}" already exists in this faculty`,
        );
      }
    }
  }
}
