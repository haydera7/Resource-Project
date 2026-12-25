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
exports.CoursesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const pagination_helper_1 = require("../../../common/helpers/pagination.helper");
const deletion_guard_service_1 = require("../deletion/deletion-guard.service");
const course_entity_1 = require("../entities/course.entity");
const academic_scope_service_1 = require("./academic-scope.service");
let CoursesService = class CoursesService {
    coursesRepository;
    scopeService;
    deletionGuard;
    constructor(coursesRepository, scopeService, deletionGuard) {
        this.coursesRepository = coursesRepository;
        this.scopeService = scopeService;
        this.deletionGuard = deletionGuard;
    }
    async findAll(user, query) {
        const scope = await this.scopeService.resolveCourseListScope(user, query.departmentId);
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
            qb.andWhere(new typeorm_2.Brackets((sub) => {
                sub
                    .where('course.name ILIKE :term', { term: `%${term}%` })
                    .orWhere('course.code ILIKE :term', { term: `%${term}%` });
            }));
        }
        qb.orderBy('course.code', 'ASC').skip(query.skip).take(query.limit);
        const [items, total] = await qb.getManyAndCount();
        return (0, pagination_helper_1.createPaginatedResponse)(items, total, query);
    }
    async findOne(user, id) {
        const course = await this.scopeService.resolveCourseAccess(user, id);
        return course;
    }
    async create(user, dto) {
        await this.scopeService.resolveDepartmentForCourseMutation(user, dto.departmentId);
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
    async update(user, id, dto) {
        const course = await this.scopeService.resolveCourseAccess(user, id);
        let targetDepartmentId = course.departmentId;
        if (dto.departmentId !== undefined &&
            dto.departmentId !== course.departmentId) {
            await this.scopeService.resolveDepartmentForCourseMutation(user, dto.departmentId);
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
    async remove(user, id) {
        const course = await this.scopeService.resolveCourseAccess(user, id);
        await this.deletionGuard.assertCanDelete('course', id);
        await this.coursesRepository.remove(course);
        return { message: 'Course deleted successfully' };
    }
    async assertCodeUniqueInDepartment(departmentId, code, excludeId) {
        const qb = this.coursesRepository
            .createQueryBuilder('course')
            .where('course.departmentId = :departmentId', { departmentId })
            .andWhere('LOWER(course.code) = LOWER(:code)', { code });
        if (excludeId) {
            qb.andWhere('course.id != :excludeId', { excludeId });
        }
        if (await qb.getExists()) {
            throw new common_1.ConflictException(`Course code "${code}" already exists in this department`);
        }
    }
};
exports.CoursesService = CoursesService;
exports.CoursesService = CoursesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(course_entity_1.Course)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        academic_scope_service_1.AcademicScopeService,
        deletion_guard_service_1.DeletionGuardService])
], CoursesService);
//# sourceMappingURL=courses.service.js.map