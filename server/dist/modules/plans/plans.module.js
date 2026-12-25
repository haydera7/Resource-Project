"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlansModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const academic_module_1 = require("../academic/academic.module");
const subscription_entity_1 = require("../subscriptions/entities/subscription.entity");
const plans_controller_1 = require("./controllers/plans.controller");
const plan_deletion_checker_1 = require("./deletion/plan-deletion.checker");
const plan_limit_entity_1 = require("./entities/plan-limit.entity");
const plan_entity_1 = require("./entities/plan.entity");
const plans_service_1 = require("./services/plans.service");
let PlansModule = class PlansModule {
};
exports.PlansModule = PlansModule;
exports.PlansModule = PlansModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([plan_entity_1.Plan, plan_limit_entity_1.PlanLimit, subscription_entity_1.Subscription]),
            academic_module_1.AcademicModule,
        ],
        controllers: [plans_controller_1.PlansController],
        providers: [plans_service_1.PlansService, plan_deletion_checker_1.PlanDeletionChecker],
        exports: [plans_service_1.PlansService],
    })
], PlansModule);
//# sourceMappingURL=plans.module.js.map