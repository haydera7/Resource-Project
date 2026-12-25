import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { createPaginatedResponse } from '../../../common/helpers/pagination.helper';
import { PaginatedResponse } from '../../../common/interfaces/paginated-response.interface';
import { DeletionGuardService } from '../deletion/deletion-guard.service';
import {
  CreateFacultyDto,
  FacultyResponse,
  ListFacultiesQueryDto,
  UpdateFacultyDto,
} from '../dto/faculties.dto';
import { Faculty } from '../entities/faculty.entity';

@Injectable()
export class FacultiesService {
  constructor(
    @InjectRepository(Faculty)
    private readonly facultiesRepository: Repository<Faculty>,
    private readonly deletionGuard: DeletionGuardService,
  ) {}

  private toResponse(faculty: Faculty, departmentCount = 0): FacultyResponse {
    return {
      id: faculty.id,
      name: faculty.name,
      description: faculty.description,
      departmentCount,
      createdAt: faculty.createdAt,
      updatedAt: faculty.updatedAt,
    };
  }

  async findAll(
    query: ListFacultiesQueryDto,
  ): Promise<PaginatedResponse<FacultyResponse>> {
    const qb = this.facultiesRepository
      .createQueryBuilder('faculty')
      .addSelect(
        '(SELECT COUNT(*)::int FROM departments d WHERE d.faculty_id = faculty.id)',
        'departmentCount',
      );

    const term = query.search?.trim();
    if (term) {
      qb.where('faculty.name ILIKE :term', { term: `%${term}%` });
    }

    const total = await qb.getCount();
    const { entities, raw } = await qb
      .orderBy('faculty.name', 'ASC')
      .skip(query.skip)
      .take(query.limit)
      .getRawAndEntities<{ departmentCount: number }>();

    const items = entities.map((f, index) =>
      this.toResponse(f, Number(raw[index]?.departmentCount ?? 0)),
    );

    return createPaginatedResponse(items, total, query);
  }

  async findOne(id: string): Promise<FacultyResponse> {
    const { entities, raw } = await this.facultiesRepository
      .createQueryBuilder('faculty')
      .addSelect(
        '(SELECT COUNT(*)::int FROM departments d WHERE d.faculty_id = faculty.id)',
        'departmentCount',
      )
      .where('faculty.id = :id', { id })
      .getRawAndEntities<{ departmentCount: number }>();

    const faculty = entities[0];
    if (!faculty) {
      throw new NotFoundException('Faculty not found');
    }

    return this.toResponse(faculty, Number(raw[0]?.departmentCount ?? 0));
  }

  async create(dto: CreateFacultyDto): Promise<FacultyResponse> {
    const name = dto.name.trim();
    await this.assertNameUnique(name);

    const faculty = this.facultiesRepository.create({
      name,
      description: dto.description?.trim() ?? null,
    });

    const saved = await this.facultiesRepository.save(faculty);
    return this.toResponse(saved);
  }

  async update(id: string, dto: UpdateFacultyDto): Promise<FacultyResponse> {
    const faculty = await this.facultiesRepository.findOne({ where: { id } });
    if (!faculty) {
      throw new NotFoundException('Faculty not found');
    }

    if (dto.name !== undefined) {
      const name = dto.name.trim();
      await this.assertNameUnique(name, id);
      faculty.name = name;
    }

    if (dto.description !== undefined) {
      faculty.description =
        dto.description === null ? null : dto.description.trim();
    }

    await this.facultiesRepository.save(faculty);
    return this.findOne(id);
  }

  async remove(id: string): Promise<{ message: string }> {
    const faculty = await this.facultiesRepository.findOne({ where: { id } });
    if (!faculty) {
      throw new NotFoundException('Faculty not found');
    }

    await this.deletionGuard.assertCanDelete('faculty', id);
    await this.facultiesRepository.remove(faculty);
    return { message: 'Faculty deleted successfully' };
  }

  private async assertNameUnique(
    name: string,
    excludeId?: string,
  ): Promise<void> {
    const qb = this.facultiesRepository
      .createQueryBuilder('faculty')
      .where('LOWER(faculty.name) = LOWER(:name)', { name });

    if (excludeId) {
      qb.andWhere('faculty.id != :excludeId', { excludeId });
    }

    const exists = await qb.getExists();
    if (exists) {
      throw new ConflictException(`Faculty with name "${name}" already exists`);
    }
  }
}
