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
exports.StudentDevicesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const throttler_1 = require("@nestjs/throttler");
const current_user_decorator_1 = require("../../../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../../../common/decorators/roles.decorator");
const roles_enum_1 = require("../../../common/constants/roles.enum");
const notifications_dto_1 = require("../dto/notifications.dto");
const devices_service_1 = require("../services/devices.service");
let StudentDevicesController = class StudentDevicesController {
    devicesService;
    constructor(devicesService) {
        this.devicesService = devicesService;
    }
    async register(user, dto) {
        const device = await this.devicesService.registerDevice(user.id, dto.token, dto.platform);
        return {
            id: device.id,
            platform: device.platform,
            lastSeenAt: device.lastSeenAt,
        };
    }
    async unregister(user, dto) {
        await this.devicesService.unregisterDevice(user.id, dto.token);
    }
};
exports.StudentDevicesController = StudentDevicesController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({
        summary: 'Register or refresh an FCM device token (STUDENT only)',
        description: 'Upserts the FCM token for the authenticated student and refreshes lastSeenAt. If the token was previously registered by another user, it is reassigned to the current user.',
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Device token registered' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Only STUDENT accounts allowed' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, notifications_dto_1.RegisterDeviceDto]),
    __metadata("design:returntype", Promise)
], StudentDevicesController.prototype, "register", null);
__decorate([
    (0, common_1.Delete)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, swagger_1.ApiOperation)({
        summary: 'Unregister an FCM device token on logout (STUDENT only)',
        description: 'Revokes the token for the current student. Silently succeeds if the token is unknown.',
    }),
    (0, swagger_1.ApiResponse)({ status: 204, description: 'Device token unregistered' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Only STUDENT accounts allowed' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, notifications_dto_1.UnregisterDeviceDto]),
    __metadata("design:returntype", Promise)
], StudentDevicesController.prototype, "unregister", null);
exports.StudentDevicesController = StudentDevicesController = __decorate([
    (0, swagger_1.ApiTags)('Student Devices'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.STUDENT),
    (0, throttler_1.Throttle)({ default: { limit: 20, ttl: 60000 } }),
    (0, common_1.Controller)('student/devices'),
    __metadata("design:paramtypes", [devices_service_1.DevicesService])
], StudentDevicesController);
//# sourceMappingURL=student-devices.controller.js.map