import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../../../common/constants/roles.enum';
import { createPaginatedResponse } from '../../../common/helpers/pagination.helper';
import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { PaginatedResponse } from '../../../common/interfaces/paginated-response.interface';
import {
  CreateCategoryDto,
  ListCategoriesQueryDto,
  UpdateCategoryDto,
} from '../dto/categories.dto';
import { Category } from '../entities/category.entity';
import { Resource } from '../entities/resource.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
    @InjectRepository(Resource)
    private readonly resourcesRepository: Repository<Resource>,
  ) {}

  async findAll(
    user: AuthenticatedUser,
    query: ListCategoriesQueryDto,
  ): Promise<PaginatedResponse<Category>> {
    const qb = this.categoriesRepository.createQueryBuilder('cat');

    if (user.role !== Role.SUPER_ADMIN) {
      qb.andWhere('cat.isActive = true');
    }

    const term = query.search?.trim();
    if (term) {
      qb.andWhere('cat.name ILIKE :term', { term: `%${term}%` });
    }

    qb.orderBy('cat.name', 'ASC').skip(query.skip).take(query.limit);

    const [items, total] = await qb.getManyAndCount();
    return createPaginatedResponse(items, total, query);
  }

  async create(dto: CreateCategoryDto): Promise<Category> {
    const name = dto.name.trim();
    await this.assertNameUnique(name);

    const category = this.categoriesRepository.create({
      name,
      isActive: true,
      isSystem: false,
    });
    return this.categoriesRepository.save(category);
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<Category> {
    const category = await this.categoriesRepository.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    if (dto.name !== undefined) {
      const name = dto.name.trim();
      await this.assertNameUnique(name, id);
      category.name = name;
    }

    if (dto.isActive !== undefined) {
      category.isActive = dto.isActive;
    }

    if (dto.planLimitType !== undefined) {
      category.planLimitType = dto.planLimitType;
    }

    return this.categoriesRepository.save(category);
  }

  async setActive(id: string, isActive: boolean): Promise<Category> {
    const category = await this.categoriesRepository.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    category.isActive = isActive;
    return this.categoriesRepository.save(category);
  }

  async remove(id: string): Promise<{ message: string }> {
    const category = await this.categoriesRepository.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    if (category.isSystem) {
      throw new BadRequestException('System categories cannot be deleted');
    }

    const inUseCount = await this.resourcesRepository.count({
      where: { categoryId: id },
    });
    if (inUseCount > 0) {
      throw new ConflictException(
        `Cannot delete category because ${inUseCount} resource(s) depend on it`,
      );
    }

    await this.categoriesRepository.remove(category);
    return { message: 'Category deleted successfully' };
  }

  private async assertNameUnique(
    name: string,
    excludeId?: string,
  ): Promise<void> {
    const qb = this.categoriesRepository
      .createQueryBuilder('cat')
      .where('LOWER(cat.name) = LOWER(:name)', { name });

    if (excludeId) {
      qb.andWhere('cat.id != :excludeId', { excludeId });
    }

    if (await qb.getExists()) {
      throw new ConflictException(
        `Category with name "${name}" already exists`,
      );
    }
  }
}
