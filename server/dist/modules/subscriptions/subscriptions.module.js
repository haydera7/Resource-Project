"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const examination_access_entity_1 = require("../examinations/entities/examination-access.entity");
const plan_limit_entity_1 = require("../plans/entities/plan-limit.entity");
const plan_entity_1 = require("../plans/entities/plan.entity");
const category_entity_1 = require("../resources/entities/category.entity");
const resource_access_entity_1 = require("../resources/entities/resource-access.entity");
const resource_entity_1 = require("../resources/entities/resource.entity");
const student_plans_controller_1 = require("./controllers/student-plans.controller");
const subscription_entity_1 = require("./entities/subscription.entity");
const subscription_expiry_job_1 = require("./jobs/subscription-expiry.job");
const student_registered_listener_1 = require("./listeners/student-registered.listener");
const plan_access_service_1 = require("./services/plan-access.service");
const subscriptions_service_1 = require("./services/subscriptions.service");
let SubscriptionsModule = class SubscriptionsModule {
};
exports.SubscriptionsModule = SubscriptionsModule;
exports.SubscriptionsModule = SubscriptionsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                plan_entity_1.Plan,
                plan_limit_entity_1.PlanLimit,
                subscription_entity_1.Subscription,
                category_entity_1.Category,
                resource_entity_1.Resource,
                resource_access_entity_1.ResourceAccess,
                examination_access_entity_1.ExaminationAccess,
            ]),
        ],
        controllers: [student_plans_controller_1.StudentPlansController],
        providers: [
            subscriptions_service_1.SubscriptionsService,
            plan_access_service_1.PlanAccessService,
            student_registered_listener_1.StudentRegisteredListener,
            subscription_expiry_job_1.SubscriptionExpiryJob,
        ],
        exports: [subscriptions_service_1.SubscriptionsService, plan_access_service_1.PlanAccessService],
    })
], SubscriptionsModule);
//# sourceMappingURL=subscriptions.module.js.map