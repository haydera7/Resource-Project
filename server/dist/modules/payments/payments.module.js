"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const academic_module_1 = require("../academic/academic.module");
const bank_accounts_module_1 = require("../bank-accounts/bank-accounts.module");
const resources_module_1 = require("../resources/resources.module");
const storage_module_1 = require("../storage/storage.module");
const subscriptions_module_1 = require("../subscriptions/subscriptions.module");
const payments_controller_1 = require("./controllers/payments.controller");
const student_payments_controller_1 = require("./controllers/student-payments.controller");
const payment_deletion_checker_1 = require("./deletion/payment-deletion.checker");
const payment_event_entity_1 = require("./entities/payment-event.entity");
const payment_verification_entity_1 = require("./entities/payment-verification.entity");
const payment_entity_1 = require("./entities/payment.entity");
const payments_service_1 = require("./services/payments.service");
const receipt_processor_service_1 = require("./services/receipt-processor.service");
let PaymentsModule = class PaymentsModule {
};
exports.PaymentsModule = PaymentsModule;
exports.PaymentsModule = PaymentsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([payment_entity_1.Payment, payment_verification_entity_1.PaymentVerification, payment_event_entity_1.PaymentEvent]),
            academic_module_1.AcademicModule,
            subscriptions_module_1.SubscriptionsModule,
            bank_accounts_module_1.BankAccountsModule,
            resources_module_1.ResourcesModule,
            storage_module_1.StorageModule,
        ],
        controllers: [payments_controller_1.PaymentsController, student_payments_controller_1.StudentPaymentsController],
        providers: [payments_service_1.PaymentsService, receipt_processor_service_1.ReceiptProcessorService, payment_deletion_checker_1.PaymentDeletionChecker],
        exports: [payments_service_1.PaymentsService],
    })
], PaymentsModule);
//# sourceMappingURL=payments.module.js.map