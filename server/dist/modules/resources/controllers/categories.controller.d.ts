import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { CreateCategoryDto, ListCategoriesQueryDto, UpdateCategoryDto } from '../dto/categories.dto';
import { CategoriesService } from '../services/categories.service';
export declare class CategoriesController {
    private readonly categoriesService;
    constructor(categoriesService: CategoriesService);
    findAll(user: AuthenticatedUser, query: ListCategoriesQueryDto): Promise<import("../../../common/interfaces/paginated-response.interface").PaginatedResponse<import("../entities/category.entity").Category>>;
    create(dto: CreateCategoryDto): Promise<import("../entities/category.entity").Category>;
    update(id: string, dto: UpdateCategoryDto): Promise<import("../entities/category.entity").Category>;
    activate(id: string): Promise<import("../entities/category.entity").Category>;
    deactivate(id: string): Promise<import("../entities/category.entity").Category>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
