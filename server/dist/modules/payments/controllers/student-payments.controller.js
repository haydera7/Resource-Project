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
exports.StudentPaymentsController = void 0;
const node_crypto_1 = require("node:crypto");
const node_os_1 = require("node:os");
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const swagger_1 = require("@nestjs/swagger");
const throttler_1 = require("@nestjs/throttler");
const multer_1 = require("multer");
const roles_enum_1 = require("../../../common/constants/roles.enum");
const current_user_decorator_1 = require("../../../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../../../common/decorators/roles.decorator");
const payments_dto_1 = require("../dto/payments.dto");
const payments_service_1 = require("../services/payments.service");
const tempReceiptStorage = (0, multer_1.diskStorage)({
    destination: (0, node_os_1.tmpdir)(),
    filename: (_req, _file, cb) => {
        cb(null, `srms-receipt-${(0, node_crypto_1.randomUUID)()}`);
    },
});
let StudentPaymentsController = class StudentPaymentsController {
    paymentsService;
    constructor(paymentsService) {
        this.paymentsService = paymentsService;
    }
    submit(student, dto, file, idempotencyKey) {
        return this.paymentsService.submit(student, dto, file, idempotencyKey);
    }
    findAll(student, query) {
        return this.paymentsService.findAllStudent(student, query);
    }
    findOne(student, id) {
        return this.paymentsService.findOneStudent(student, id);
    }
};
exports.StudentPaymentsController = StudentPaymentsController;
__decorate([
    (0, common_1.Post)(),
    (0, throttler_1.Throttle)({ default: { limit: 20, ttl: 60_000 } }),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('receipt', { storage: tempReceiptStorage })),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiHeader)({
        name: 'Idempotency-Key',
        required: false,
        description: 'Optional key to prevent duplicate submissions on retries.',
    }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            required: ['planId', 'bankAccountId'],
            properties: {
                planId: { type: 'string', format: 'uuid' },
                bankAccountId: { type: 'string', format: 'uuid' },
                transactionReference: { type: 'string' },
                receipt: { type: 'string', format: 'binary' },
            },
        },
    }),
    (0, swagger_1.ApiConflictResponse)({
        description: 'Conflict codes: PENDING_PAYMENT_EXISTS, TRANSACTION_REFERENCE_USED, or active paid subscription conflict.',
    }),
    (0, swagger_1.ApiOperation)({
        summary: 'Submit a manual payment proof (transaction reference, receipt image, or both; STUDENT only).',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFile)()),
    __param(3, (0, common_1.Headers)('idempotency-key')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, payments_dto_1.SubmitPaymentDto, Object, String]),
    __metadata("design:returntype", void 0)
], StudentPaymentsController.prototype, "submit", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: 'List the student own payment history (paginated, newest first).',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, payments_dto_1.ListStudentPaymentsQueryDto]),
    __metadata("design:returntype", void 0)
], StudentPaymentsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get details of the student own payment (404 otherwise).',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], StudentPaymentsController.prototype, "findOne", null);
exports.StudentPaymentsController = StudentPaymentsController = __decorate([
    (0, swagger_1.ApiTags)('Student Payments'),
    (0, swagger_1.ApiBearerAuth)('access-token'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.STUDENT),
    (0, common_1.Controller)('student/payments'),
    __metadata("design:paramtypes", [payments_service_1.PaymentsService])
], StudentPaymentsController);
//# sourceMappingURL=student-payments.controller.js.map