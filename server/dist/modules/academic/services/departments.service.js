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
exports.DepartmentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const pagination_helper_1 = require("../../../common/helpers/pagination.helper");
const deletion_guard_service_1 = require("../deletion/deletion-guard.service");
const department_entity_1 = require("../entities/department.entity");
const faculty_entity_1 = require("../entities/faculty.entity");
const academic_scope_service_1 = require("./academic-scope.service");
let DepartmentsService = class DepartmentsService {
    departmentsRepository;
    facultiesRepository;
    scopeService;
    deletionGuard;
    constructor(departmentsRepository, facultiesRepository, scopeService, deletionGuard) {
        this.departmentsRepository = departmentsRepository;
        this.facultiesRepository = facultiesRepository;
        this.scopeService = scopeService;
        this.deletionGuard = deletionGuard;
    }
    toResponse(dept, courseCount = 0) {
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
    async findAll(user, query) {
        const effectiveFacultyId = this.scopeService.resolveFacultyFilter(user, query.facultyId);
        const qb = this.departmentsRepository
            .createQueryBuilder('dept')
            .addSelect('(SELECT COUNT(*)::int FROM courses c WHERE c.department_id = dept.id)', 'courseCount');
        if (effectiveFacultyId) {
            qb.andWhere('dept.facultyId = :facultyId', {
                facultyId: effectiveFacultyId,
            });
        }
        const term = query.search?.trim();
        if (term) {
            qb.andWhere(new typeorm_2.Brackets((sub) => {
                sub
                    .where('dept.name ILIKE :term', { term: `%${term}%` })
                    .orWhere('dept.code ILIKE :term', { term: `%${term}%` });
            }));
        }
        const total = await qb.getCount();
        const { entities, raw } = await qb
            .orderBy('dept.name', 'ASC')
            .skip(query.skip)
            .take(query.limit)
            .getRawAndEntities();
        const items = entities.map((d, index) => this.toResponse(d, Number(raw[index]?.courseCount ?? 0)));
        return (0, pagination_helper_1.createPaginatedResponse)(items, total, query);
    }
    async findOne(user, id) {
        await this.scopeService.resolveDepartmentAccess(user, id);
        const { entities, raw } = await this.departmentsRepository
            .createQueryBuilder('dept')
            .addSelect('(SELECT COUNT(*)::int FROM courses c WHERE c.department_id = dept.id)', 'courseCount')
            .where('dept.id = :id', { id })
            .getRawAndEntities();
        const dept = entities[0];
        if (!dept) {
            throw new common_1.NotFoundException('Department not found');
        }
        return this.toResponse(dept, Number(raw[0]?.courseCount ?? 0));
    }
    async create(user, dto) {
        const facultyId = this.scopeService.resolveFacultyForCreate(user, dto.facultyId);
        const facultyExists = await this.facultiesRepository.exists({
            where: { id: facultyId },
        });
        if (!facultyExists) {
            throw new common_1.NotFoundException('Faculty not found');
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
    async update(user, id, dto) {
        const dept = await this.scopeService.resolveDepartmentAccess(user, id);
        let targetFacultyId = dept.facultyId;
        if (dto.facultyId !== undefined && dto.facultyId !== dept.facultyId) {
            this.scopeService.assertCanMoveDepartment(user, dto.facultyId);
            const facultyExists = await this.facultiesRepository.exists({
                where: { id: dto.facultyId },
            });
            if (!facultyExists) {
                throw new common_1.NotFoundException('Target faculty not found');
            }
            targetFacultyId = dto.facultyId;
        }
        const nextName = dto.name !== undefined ? dto.name.trim() : dept.name;
        const nextCode = dto.code !== undefined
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
    async remove(user, id) {
        const dept = await this.scopeService.resolveDepartmentAccess(user, id);
        await this.deletionGuard.assertCanDelete('department', id);
        await this.departmentsRepository.remove(dept);
        return { message: 'Department deleted successfully' };
    }
    async assertUniqueInFaculty(facultyId, name, code, excludeId) {
        const nameQb = this.departmentsRepository
            .createQueryBuilder('dept')
            .where('dept.facultyId = :facultyId', { facultyId })
            .andWhere('LOWER(dept.name) = LOWER(:name)', { name });
        if (excludeId) {
            nameQb.andWhere('dept.id != :excludeId', { excludeId });
        }
        if (await nameQb.getExists()) {
            throw new common_1.ConflictException(`Department "${name}" already exists in this faculty`);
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
                throw new common_1.ConflictException(`Department code "${code}" already exists in this faculty`);
            }
        }
    }
};
exports.DepartmentsService = DepartmentsService;
exports.DepartmentsService = DepartmentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(department_entity_1.Department)),
    __param(1, (0, typeorm_1.InjectRepository)(faculty_entity_1.Faculty)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        academic_scope_service_1.AcademicScopeService,
        deletion_guard_service_1.DeletionGuardService])
], DepartmentsService);
//# sourceMappingURL=departments.service.js.map