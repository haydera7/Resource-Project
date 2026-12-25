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
exports.PaymentDeletionChecker = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const deletion_guard_service_1 = require("../../academic/deletion/deletion-guard.service");
const payment_entity_1 = require("../entities/payment.entity");
const payment_enums_1 = require("../enums/payment.enums");
let PaymentDeletionChecker = class PaymentDeletionChecker {
    deletionGuard;
    paymentsRepository;
    constructor(deletionGuard, paymentsRepository) {
        this.deletionGuard = deletionGuard;
        this.paymentsRepository = paymentsRepository;
    }
    onModuleInit() {
        this.deletionGuard.registerChecker({
            entityType: 'plan',
            check: async (planId) => {
                const count = await this.paymentsRepository.count({
                    where: { planId },
                });
                return count > 0 ? { label: 'payment(s)', count } : null;
            },
        });
        this.deletionGuard.registerChecker({
            entityType: 'bank_account',
            check: async (bankAccountId) => {
                const count = await this.paymentsRepository.count({
                    where: { bankAccountId, status: payment_enums_1.PaymentStatus.PENDING },
                });
                return count > 0 ? { label: 'pending payment(s)', count } : null;
            },
        });
    }
};
exports.PaymentDeletionChecker = PaymentDeletionChecker;
exports.PaymentDeletionChecker = PaymentDeletionChecker = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(payment_entity_1.Payment)),
    __metadata("design:paramtypes", [deletion_guard_service_1.DeletionGuardService,
        typeorm_2.Repository])
], PaymentDeletionChecker);
//# sourceMappingURL=payment-deletion.checker.js.map