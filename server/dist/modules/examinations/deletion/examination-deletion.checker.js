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
exports.ExaminationDeletionChecker = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const deletion_guard_service_1 = require("../../academic/deletion/deletion-guard.service");
const examination_entity_1 = require("../entities/examination.entity");
let ExaminationDeletionChecker = class ExaminationDeletionChecker {
    examinationsRepository;
    deletionGuard;
    constructor(examinationsRepository, deletionGuard) {
        this.examinationsRepository = examinationsRepository;
        this.deletionGuard = deletionGuard;
    }
    onModuleInit() {
        this.deletionGuard.registerChecker({
            entityType: 'department',
            check: async (departmentId) => {
                const count = await this.examinationsRepository.count({
                    where: { departmentId, deletedAt: (0, typeorm_2.IsNull)() },
                });
                return count > 0 ? { label: 'examination(s)', count } : null;
            },
        });
        this.deletionGuard.registerChecker({
            entityType: 'course',
            check: async (courseId) => {
                const count = await this.examinationsRepository.count({
                    where: { courseId, deletedAt: (0, typeorm_2.IsNull)() },
                });
                return count > 0 ? { label: 'examination(s)', count } : null;
            },
        });
    }
};
exports.ExaminationDeletionChecker = ExaminationDeletionChecker;
exports.ExaminationDeletionChecker = ExaminationDeletionChecker = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(examination_entity_1.Examination)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        deletion_guard_service_1.DeletionGuardService])
], ExaminationDeletionChecker);
//# sourceMappingURL=examination-deletion.checker.js.map