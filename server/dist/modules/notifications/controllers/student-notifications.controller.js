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
exports.StudentNotificationsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const roles_enum_1 = require("../../../common/constants/roles.enum");
const current_user_decorator_1 = require("../../../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../../../common/decorators/roles.decorator");
const pagination_query_dto_1 = require("../../../common/dto/pagination-query.dto");
const notifications_service_1 = require("../services/notifications.service");
let StudentNotificationsController = class StudentNotificationsController {
    notificationsService;
    constructor(notificationsService) {
        this.notificationsService = notificationsService;
    }
    list(user, query) {
        return this.notificationsService.listForStudent(user.id, query);
    }
    getUnreadCount(user) {
        return this.notificationsService.getUnreadCount(user.id);
    }
    markAsRead(user, id) {
        return this.notificationsService.markAsRead(user.id, id);
    }
    markAllAsRead(user) {
        return this.notificationsService.markAllAsRead(user.id);
    }
};
exports.StudentNotificationsController = StudentNotificationsController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: 'List notifications for the authenticated student (STUDENT only)',
        description: 'Returns paginated in-app notifications ordered newest first (id, type, title, body, data, readAt, createdAt).',
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Paginated notification inbox' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Only STUDENT accounts allowed' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, pagination_query_dto_1.PaginationQueryDto]),
    __metadata("design:returntype", void 0)
], StudentNotificationsController.prototype, "list", null);
__decorate([
    (0, common_1.Get)('unread-count'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get unread notification count (STUDENT only)',
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Unread notification count' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StudentNotificationsController.prototype, "getUnreadCount", null);
__decorate([
    (0, common_1.Post)(':id/read'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({
        summary: 'Mark one notification as read (STUDENT only)',
        description: 'Marks the notification as read if it belongs to the authenticated student; returns 404 otherwise.',
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Notification marked as read' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Notification not found' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], StudentNotificationsController.prototype, "markAsRead", null);
__decorate([
    (0, common_1.Post)('read-all'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({
        summary: 'Mark all notifications as read (STUDENT only)',
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'All notifications marked as read' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StudentNotificationsController.prototype, "markAllAsRead", null);
exports.StudentNotificationsController = StudentNotificationsController = __decorate([
    (0, swagger_1.ApiTags)('Student Notifications'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.STUDENT),
    (0, common_1.Controller)('student/notifications'),
    __metadata("design:paramtypes", [notifications_service_1.NotificationsService])
], StudentNotificationsController);
//# sourceMappingURL=student-notifications.controller.js.map