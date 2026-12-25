"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResourcesModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const academic_module_1 = require("../academic/academic.module");
const storage_module_1 = require("../storage/storage.module");
const subscriptions_module_1 = require("../subscriptions/subscriptions.module");
const categories_controller_1 = require("./controllers/categories.controller");
const resources_controller_1 = require("./controllers/resources.controller");
const student_resources_controller_1 = require("./controllers/student-resources.controller");
const resource_deletion_checker_1 = require("./deletion/resource-deletion.checker");
const category_entity_1 = require("./entities/category.entity");
const resource_access_entity_1 = require("./entities/resource-access.entity");
const resource_entity_1 = require("./entities/resource.entity");
const resource_access_policy_1 = require("./policies/resource-access.policy");
const categories_service_1 = require("./services/categories.service");
const conversion_service_1 = require("./services/conversion.service");
const file_validation_service_1 = require("./services/file-validation.service");
const resources_service_1 = require("./services/resources.service");
let ResourcesModule = class ResourcesModule {
};
exports.ResourcesModule = ResourcesModule;
exports.ResourcesModule = ResourcesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([category_entity_1.Category, resource_entity_1.Resource, resource_access_entity_1.ResourceAccess]),
            academic_module_1.AcademicModule,
            storage_module_1.StorageModule,
            subscriptions_module_1.SubscriptionsModule,
        ],
        controllers: [
            categories_controller_1.CategoriesController,
            resources_controller_1.ResourcesController,
            student_resources_controller_1.StudentResourcesController,
        ],
        providers: [
            categories_service_1.CategoriesService,
            file_validation_service_1.FileValidationService,
            conversion_service_1.ConversionService,
            resources_service_1.ResourcesService,
            resource_deletion_checker_1.ResourceDeletionChecker,
            {
                provide: resource_access_policy_1.RESOURCE_ACCESS_POLICY,
                useClass: resource_access_policy_1.DefaultResourceAccessPolicy,
            },
        ],
        exports: [
            typeorm_1.TypeOrmModule,
            resource_access_policy_1.RESOURCE_ACCESS_POLICY,
            file_validation_service_1.FileValidationService,
            conversion_service_1.ConversionService,
        ],
    })
], ResourcesModule);
//# sourceMappingURL=resources.module.js.map