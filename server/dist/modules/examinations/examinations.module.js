"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExaminationsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const academic_module_1 = require("../academic/academic.module");
const resources_module_1 = require("../resources/resources.module");
const storage_module_1 = require("../storage/storage.module");
const subscriptions_module_1 = require("../subscriptions/subscriptions.module");
const examinations_controller_1 = require("./controllers/examinations.controller");
const student_examinations_controller_1 = require("./controllers/student-examinations.controller");
const examination_deletion_checker_1 = require("./deletion/examination-deletion.checker");
const examination_access_entity_1 = require("./entities/examination-access.entity");
const examination_entity_1 = require("./entities/examination.entity");
const examination_access_policy_1 = require("./policies/examination-access.policy");
const examinations_service_1 = require("./services/examinations.service");
let ExaminationsModule = class ExaminationsModule {
};
exports.ExaminationsModule = ExaminationsModule;
exports.ExaminationsModule = ExaminationsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([examination_entity_1.Examination, examination_access_entity_1.ExaminationAccess]),
            academic_module_1.AcademicModule,
            resources_module_1.ResourcesModule,
            storage_module_1.StorageModule,
            subscriptions_module_1.SubscriptionsModule,
        ],
        controllers: [examinations_controller_1.ExaminationsController, student_examinations_controller_1.StudentExaminationsController],
        providers: [
            examinations_service_1.ExaminationsService,
            examination_deletion_checker_1.ExaminationDeletionChecker,
            {
                provide: examination_access_policy_1.EXAMINATION_ACCESS_POLICY,
                useClass: examination_access_policy_1.DefaultExaminationAccessPolicy,
            },
        ],
        exports: [typeorm_1.TypeOrmModule, examination_access_policy_1.EXAMINATION_ACCESS_POLICY],
    })
], ExaminationsModule);
//# sourceMappingURL=examinations.module.js.map