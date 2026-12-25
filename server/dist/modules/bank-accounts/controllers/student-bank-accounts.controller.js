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
Object.defineProperty(exports, "__esModule", { value: true });
exports.StudentBankAccountsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const roles_enum_1 = require("../../../common/constants/roles.enum");
const roles_decorator_1 = require("../../../common/decorators/roles.decorator");
const bank_accounts_service_1 = require("../services/bank-accounts.service");
let StudentBankAccountsController = class StudentBankAccountsController {
    bankAccountsService;
    constructor(bankAccountsService) {
        this.bankAccountsService = bankAccountsService;
    }
    listActive() {
        return this.bankAccountsService.listStudentActive();
    }
};
exports.StudentBankAccountsController = StudentBankAccountsController;
__decorate([
    (0, common_1.Get)(),
    (0, common_1.Header)('Cache-Control', 'no-store, private, max-age=0'),
    (0, swagger_1.ApiOperation)({
        summary: 'List active receiving bank accounts for student payments (STUDENT only; no internal or audit fields).',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], StudentBankAccountsController.prototype, "listActive", null);
exports.StudentBankAccountsController = StudentBankAccountsController = __decorate([
    (0, swagger_1.ApiTags)('Student Bank Accounts'),
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.STUDENT),
    (0, common_1.Controller)('student/bank-accounts'),
    __metadata("design:paramtypes", [bank_accounts_service_1.BankAccountsService])
], StudentBankAccountsController);
//# sourceMappingURL=student-bank-accounts.controller.js.map