"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoriesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const roles_enum_1 = require("../../../common/constants/roles.enum");
const pagination_helper_1 = require("../../../common/helpers/pagination.helper");
const category_entity_1 = require("../entities/category.entity");
const resource_entity_1 = require("../entities/resource.entity");
let CategoriesService = class CategoriesService {
    categoriesRepository;
    resourcesRepository;
    constructor(categoriesRepository, resourcesRepository) {
        this.categoriesRepository = categoriesRepository;
        this.resourcesRepository = resourcesRepository;
    }
    async findAll(user, query) {
        const qb = this.categoriesRepository.createQueryBuilder('cat');
        if (user.role !== roles_enum_1.Role.SUPER_ADMIN) {
            qb.andWhere('cat.isActive = true');
        }
        const term = query.search?.trim();
        if (term) {
            qb.andWhere('cat.name ILIKE :term', { term: `%${term}%` });
        }
        qb.orderBy('cat.name', 'ASC').skip(query.skip).take(query.limit);
        const [items, total] = await qb.getManyAndCount();
        return (0, pagination_helper_1.createPaginatedResponse)(items, total, query);
    }
    async create(dto) {
        const name = dto.name.trim();
        await this.assertNameUnique(name);
        const category = this.categoriesRepository.create({
            name,
            isActive: true,
            isSystem: false,
        });
        return this.categoriesRepository.save(category);
    }
    async update(id, dto) {
        const category = await this.categoriesRepository.findOne({ where: { id } });
        if (!category) {
            throw new common_1.NotFoundException('Category not found');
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
    async setActive(id, isActive) {
        const category = await this.categoriesRepository.findOne({ where: { id } });
        if (!category) {
            throw new common_1.NotFoundException('Category not found');
        }
        category.isActive = isActive;
        return this.categoriesRepository.save(category);
    }
    async remove(id) {
        const category = await this.categoriesRepository.findOne({ where: { id } });
        if (!category) {
            throw new common_1.NotFoundException('Category not found');
        }
        if (category.isSystem) {
            throw new common_1.BadRequestException('System categories cannot be deleted');
        }
        const inUseCount = await this.resourcesRepository.count({
            where: { categoryId: id },
        });
        if (inUseCount > 0) {
            throw new common_1.ConflictException(`Cannot delete category because ${inUseCount} resource(s) depend on it`);
        }
        await this.categoriesRepository.remove(category);
        return { message: 'Category deleted successfully' };
    }
    async assertNameUnique(name, excludeId) {
        const qb = this.categoriesRepository
            .createQueryBuilder('cat')
            .where('LOWER(cat.name) = LOWER(:name)', { name });
        if (excludeId) {
            qb.andWhere('cat.id != :excludeId', { excludeId });
        }
        if (await qb.getExists()) {
            throw new common_1.ConflictException(`Category with name "${name}" already exists`);
        }
    }
};
exports.CategoriesService = CategoriesService;
exports.CategoriesService = CategoriesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(category_entity_1.Category)),
    __param(1, (0, typeorm_1.InjectRepository)(resource_entity_1.Resource)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], CategoriesService);
//# sourceMappingURL=categories.service.js.map