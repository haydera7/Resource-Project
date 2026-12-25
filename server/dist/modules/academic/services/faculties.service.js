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
exports.FacultiesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const pagination_helper_1 = require("../../../common/helpers/pagination.helper");
const deletion_guard_service_1 = require("../deletion/deletion-guard.service");
const faculty_entity_1 = require("../entities/faculty.entity");
let FacultiesService = class FacultiesService {
    facultiesRepository;
    deletionGuard;
    constructor(facultiesRepository, deletionGuard) {
        this.facultiesRepository = facultiesRepository;
        this.deletionGuard = deletionGuard;
    }
    toResponse(faculty, departmentCount = 0) {
        return {
            id: faculty.id,
            name: faculty.name,
            description: faculty.description,
            departmentCount,
            createdAt: faculty.createdAt,
            updatedAt: faculty.updatedAt,
        };
    }
    async findAll(query) {
        const qb = this.facultiesRepository
            .createQueryBuilder('faculty')
            .addSelect('(SELECT COUNT(*)::int FROM departments d WHERE d.faculty_id = faculty.id)', 'departmentCount');
        const term = query.search?.trim();
        if (term) {
            qb.where('faculty.name ILIKE :term', { term: `%${term}%` });
        }
        const total = await qb.getCount();
        const { entities, raw } = await qb
            .orderBy('faculty.name', 'ASC')
            .skip(query.skip)
            .take(query.limit)
            .getRawAndEntities();
        const items = entities.map((f, index) => this.toResponse(f, Number(raw[index]?.departmentCount ?? 0)));
        return (0, pagination_helper_1.createPaginatedResponse)(items, total, query);
    }
    async findOne(id) {
        const { entities, raw } = await this.facultiesRepository
            .createQueryBuilder('faculty')
            .addSelect('(SELECT COUNT(*)::int FROM departments d WHERE d.faculty_id = faculty.id)', 'departmentCount')
            .where('faculty.id = :id', { id })
            .getRawAndEntities();
        const faculty = entities[0];
        if (!faculty) {
            throw new common_1.NotFoundException('Faculty not found');
        }
        return this.toResponse(faculty, Number(raw[0]?.departmentCount ?? 0));
    }
    async create(dto) {
        const name = dto.name.trim();
        await this.assertNameUnique(name);
        const faculty = this.facultiesRepository.create({
            name,
            description: dto.description?.trim() ?? null,
        });
        const saved = await this.facultiesRepository.save(faculty);
        return this.toResponse(saved);
    }
    async update(id, dto) {
        const faculty = await this.facultiesRepository.findOne({ where: { id } });
        if (!faculty) {
            throw new common_1.NotFoundException('Faculty not found');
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
    async remove(id) {
        const faculty = await this.facultiesRepository.findOne({ where: { id } });
        if (!faculty) {
            throw new common_1.NotFoundException('Faculty not found');
        }
        await this.deletionGuard.assertCanDelete('faculty', id);
        await this.facultiesRepository.remove(faculty);
        return { message: 'Faculty deleted successfully' };
    }
    async assertNameUnique(name, excludeId) {
        const qb = this.facultiesRepository
            .createQueryBuilder('faculty')
            .where('LOWER(faculty.name) = LOWER(:name)', { name });
        if (excludeId) {
            qb.andWhere('faculty.id != :excludeId', { excludeId });
        }
        const exists = await qb.getExists();
        if (exists) {
            throw new common_1.ConflictException(`Faculty with name "${name}" already exists`);
        }
    }
};
exports.FacultiesService = FacultiesService;
exports.FacultiesService = FacultiesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(faculty_entity_1.Faculty)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        deletion_guard_service_1.DeletionGuardService])
], FacultiesService);
//# sourceMappingURL=faculties.service.js.map