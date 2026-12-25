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
exports.DeletionGuardService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../../users/entities/user.entity");
const course_entity_1 = require("../entities/course.entity");
const department_entity_1 = require("../entities/department.entity");
let DeletionGuardService = class DeletionGuardService {
    departmentsRepository;
    coursesRepository;
    usersRepository;
    checkers = [];
    constructor(departmentsRepository, coursesRepository, usersRepository) {
        this.departmentsRepository = departmentsRepository;
        this.coursesRepository = coursesRepository;
        this.usersRepository = usersRepository;
    }
    onModuleInit() {
        this.registerChecker({
            entityType: 'faculty',
            check: async (facultyId) => {
                const count = await this.departmentsRepository.count({
                    where: { facultyId },
                });
                return count > 0 ? { label: 'department(s)', count } : null;
            },
        });
        this.registerChecker({
            entityType: 'faculty',
            check: async (facultyId) => {
                const count = await this.usersRepository.count({
                    where: { facultyId, deletedAt: (0, typeorm_2.IsNull)() },
                });
                return count > 0 ? { label: 'user(s)', count } : null;
            },
        });
        this.registerChecker({
            entityType: 'department',
            check: async (departmentId) => {
                const count = await this.coursesRepository.count({
                    where: { departmentId },
                });
                return count > 0 ? { label: 'course(s)', count } : null;
            },
        });
        this.registerChecker({
            entityType: 'department',
            check: async (departmentId) => {
                const count = await this.usersRepository.count({
                    where: { departmentId, deletedAt: (0, typeorm_2.IsNull)() },
                });
                return count > 0 ? { label: 'student(s)', count } : null;
            },
        });
    }
    registerChecker(checker) {
        this.checkers.push(checker);
    }
    async assertCanDelete(entityType, entityId) {
        const matching = this.checkers.filter((c) => c.entityType === entityType);
        const results = await Promise.all(matching.map((c) => c.check(entityId)));
        const blocking = results.filter((dep) => dep !== null && dep.count > 0);
        if (blocking.length > 0) {
            const summary = blocking
                .map((dep) => `${dep.count} ${dep.label}`)
                .join(', ');
            throw new common_1.ConflictException(`Cannot delete ${entityType} because it has dependent ${summary}`);
        }
    }
};
exports.DeletionGuardService = DeletionGuardService;
exports.DeletionGuardService = DeletionGuardService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(department_entity_1.Department)),
    __param(1, (0, typeorm_1.InjectRepository)(course_entity_1.Course)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], DeletionGuardService);
//# sourceMappingURL=deletion-guard.service.js.map