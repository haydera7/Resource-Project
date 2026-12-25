import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { createPaginatedResponse } from '../../common/helpers/pagination.helper';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { Department } from './entities/department.entity';
import { Faculty } from './entities/faculty.entity';

@Injectable()
export class AcademicService {
  constructor(
    @InjectRepository(Faculty)
    private readonly facultiesRepository: Repository<Faculty>,
    @InjectRepository(Department)
    private readonly departmentsRepository: Repository<Department>,
  ) {}

  async listFaculties(
    query: PaginationQueryDto,
  ): Promise<PaginatedResponse<Faculty>> {
    const [items, total] = await this.facultiesRepository.findAndCount({
      order: { name: 'ASC' },
      skip: query.skip,
      take: query.limit,
    });

    return createPaginatedResponse(items, total, query);
  }

  async listDepartmentsByFaculty(
    facultyId: string,
    query: PaginationQueryDto,
  ): Promise<PaginatedResponse<Department>> {
    const facultyExists = await this.facultiesRepository.exists({
      where: { id: facultyId },
    });

    if (!facultyExists) {
      throw new NotFoundException('Faculty not found');
    }

    const [items, total] = await this.departmentsRepository.findAndCount({
      where: { facultyId },
      order: { name: 'ASC' },
      skip: query.skip,
      take: query.limit,
    });

    return createPaginatedResponse(items, total, query);
  }
}
