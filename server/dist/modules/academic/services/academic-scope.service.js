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
exports.AcademicScopeService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const roles_enum_1 = require("../../../common/constants/roles.enum");
const course_entity_1 = require("../entities/course.entity");
const department_entity_1 = require("../entities/department.entity");
let AcademicScopeService = class AcademicScopeService {
    departmentsRepository;
    coursesRepository;
    constructor(departmentsRepository, coursesRepository) {
        this.departmentsRepository = departmentsRepository;
        this.coursesRepository = coursesRepository;
    }
    resolveFacultyFilter(user, requestedFacultyId) {
        if (user.role === roles_enum_1.Role.SUPER_ADMIN) {
            return requestedFacultyId;
        }
        if (user.role === roles_enum_1.Role.ADMIN) {
            if (!user.facultyId) {
                throw new common_1.ForbiddenException('Admin has no assigned faculty');
            }
            if (requestedFacultyId && requestedFacultyId !== user.facultyId) {
                throw new common_1.ForbiddenException('Admins may only access their assigned faculty');
            }
            return user.facultyId;
        }
        throw new common_1.ForbiddenException('Insufficient permissions');
    }
    resolveFacultyForCreate(user, bodyFacultyId) {
        if (user.role === roles_enum_1.Role.SUPER_ADMIN) {
            if (!bodyFacultyId) {
                throw new common_1.ForbiddenException('facultyId is required');
            }
            return bodyFacultyId;
        }
        if (user.role === roles_enum_1.Role.ADMIN) {
            if (!user.facultyId) {
                throw new common_1.ForbiddenException('Admin has no assigned faculty');
            }
            if (bodyFacultyId && bodyFacultyId !== user.facultyId) {
                throw new common_1.ForbiddenException('Admins cannot create records in another faculty');
            }
            return user.facultyId;
        }
        throw new common_1.ForbiddenException('Insufficient permissions');
    }
    async resolveDepartmentAccess(user, departmentId) {
        const department = await this.departmentsRepository.findOne({
            where: { id: departmentId },
        });
        if (!department) {
            throw new common_1.NotFoundException('Department not found');
        }
        if (user.role === roles_enum_1.Role.ADMIN && department.facultyId !== user.facultyId) {
            throw new common_1.NotFoundException('Department not found');
        }
        return department;
    }
    assertCanMoveDepartment(user, targetFacultyId) {
        if (user.role === roles_enum_1.Role.SUPER_ADMIN) {
            return;
        }
        if (user.role === roles_enum_1.Role.ADMIN && targetFacultyId !== user.facultyId) {
            throw new common_1.ForbiddenException('Admins cannot move a department to another faculty');
        }
    }
    async resolveDepartmentForCourseMutation(user, departmentId) {
        const department = await this.departmentsRepository.findOne({
            where: { id: departmentId },
        });
        if (!department) {
            throw new common_1.NotFoundException('Department not found');
        }
        if (user.role === roles_enum_1.Role.ADMIN && department.facultyId !== user.facultyId) {
            throw new common_1.ForbiddenException('Admins cannot manage courses in another faculty');
        }
        return department;
    }
    async resolveCourseListScope(user, requestedDepartmentId) {
        if (user.role === roles_enum_1.Role.SUPER_ADMIN) {
            return { departmentId: requestedDepartmentId };
        }
        if (user.role === roles_enum_1.Role.ADMIN) {
            if (!user.facultyId) {
                throw new common_1.ForbiddenException('Admin has no assigned faculty');
            }
            if (requestedDepartmentId) {
                const dept = await this.departmentsRepository.findOne({
                    where: { id: requestedDepartmentId },
                });
                if (!dept) {
                    throw new common_1.NotFoundException('Department not found');
                }
                if (dept.facultyId !== user.facultyId) {
                    throw new common_1.ForbiddenException('Admins may only view courses within their assigned faculty');
                }
            }
            return {
                facultyId: user.facultyId,
                departmentId: requestedDepartmentId,
            };
        }
        if (user.role === roles_enum_1.Role.STUDENT) {
            if (!user.departmentId) {
                throw new common_1.ForbiddenException('Student has no assigned department');
            }
            if (requestedDepartmentId &&
                requestedDepartmentId !== user.departmentId) {
                throw new common_1.ForbiddenException('Students may only view courses in their own department');
            }
            return { departmentId: user.departmentId };
        }
        throw new common_1.ForbiddenException('Insufficient permissions');
    }
    async resolveCourseAccess(user, courseId) {
        const course = await this.coursesRepository.findOne({
            where: { id: courseId },
            relations: { department: true },
        });
        if (!course) {
            throw new common_1.NotFoundException('Course not found');
        }
        if (user.role === roles_enum_1.Role.ADMIN &&
            course.department.facultyId !== user.facultyId) {
            throw new common_1.NotFoundException('Course not found');
        }
        return course;
    }
};
exports.AcademicScopeService = AcademicScopeService;
exports.AcademicScopeService = AcademicScopeService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(department_entity_1.Department)),
    __param(1, (0, typeorm_1.InjectRepository)(course_entity_1.Course)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], AcademicScopeService);
//# sourceMappingURL=academic-scope.service.js.map