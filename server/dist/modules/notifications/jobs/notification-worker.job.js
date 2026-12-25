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
var NotificationWorkerJob_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationWorkerJob = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const notifications_service_1 = require("../services/notifications.service");
let NotificationWorkerJob = NotificationWorkerJob_1 = class NotificationWorkerJob {
    notificationsService;
    logger = new common_1.Logger(NotificationWorkerJob_1.name);
    constructor(notificationsService) {
        this.notificationsService = notificationsService;
    }
    async handlePendingNotifications() {
        try {
            await this.notificationsService.processPendingBatch();
        }
        catch (error) {
            this.logger.error(`Notification worker error: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
};
exports.NotificationWorkerJob = NotificationWorkerJob;
__decorate([
    (0, schedule_1.Interval)(5000),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], NotificationWorkerJob.prototype, "handlePendingNotifications", null);
exports.NotificationWorkerJob = NotificationWorkerJob = NotificationWorkerJob_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [notifications_service_1.NotificationsService])
], NotificationWorkerJob);
//# sourceMappingURL=notification-worker.job.js.map