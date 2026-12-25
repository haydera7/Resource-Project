import { Repository } from 'typeorm';
import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { PaginatedResponse } from '../../../common/interfaces/paginated-response.interface';
import { CreateCategoryDto, ListCategoriesQueryDto, UpdateCategoryDto } from '../dto/categories.dto';
import { Category } from '../entities/category.entity';
import { Resource } from '../entities/resource.entity';
export declare class CategoriesService {
    private readonly categoriesRepository;
    private readonly resourcesRepository;
    constructor(categoriesRepository: Repository<Category>, resourcesRepository: Repository<Resource>);
    findAll(user: AuthenticatedUser, query: ListCategoriesQueryDto): Promise<PaginatedResponse<Category>>;
    create(dto: CreateCategoryDto): Promise<Category>;
    update(id: string, dto: UpdateCategoryDto): Promise<Category>;
    setActive(id: string, isActive: boolean): Promise<Category>;
    remove(id: string): Promise<{
        message: string;
    }>;
    private assertNameUnique;
}
