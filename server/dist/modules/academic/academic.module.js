"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AcademicModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const user_entity_1 = require("../users/entities/user.entity");
const academic_controller_1 = require("./academic.controller");
const academic_service_1 = require("./academic.service");
const courses_controller_1 = require("./controllers/courses.controller");
const departments_controller_1 = require("./controllers/departments.controller");
const faculties_controller_1 = require("./controllers/faculties.controller");
const deletion_guard_service_1 = require("./deletion/deletion-guard.service");
const course_entity_1 = require("./entities/course.entity");
const department_entity_1 = require("./entities/department.entity");
const faculty_entity_1 = require("./entities/faculty.entity");
const academic_scope_service_1 = require("./services/academic-scope.service");
const courses_service_1 = require("./services/courses.service");
const departments_service_1 = require("./services/departments.service");
const faculties_service_1 = require("./services/faculties.service");
let AcademicModule = class AcademicModule {
};
exports.AcademicModule = AcademicModule;
exports.AcademicModule = AcademicModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([faculty_entity_1.Faculty, department_entity_1.Department, course_entity_1.Course, user_entity_1.User])],
        controllers: [
            academic_controller_1.AcademicController,
            faculties_controller_1.FacultiesController,
            departments_controller_1.DepartmentsController,
            courses_controller_1.CoursesController,
        ],
        providers: [
            academic_service_1.AcademicService,
            faculties_service_1.FacultiesService,
            departments_service_1.DepartmentsService,
            courses_service_1.CoursesService,
            academic_scope_service_1.AcademicScopeService,
            deletion_guard_service_1.DeletionGuardService,
        ],
        exports: [typeorm_1.TypeOrmModule, academic_scope_service_1.AcademicScopeService, deletion_guard_service_1.DeletionGuardService],
    })
], AcademicModule);
//# sourceMappingURL=academic.module.js.map