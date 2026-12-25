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
var StudentRegisteredListener_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StudentRegisteredListener = void 0;
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const student_registered_event_1 = require("../../auth/events/student-registered.event");
const subscriptions_service_1 = require("../services/subscriptions.service");
let StudentRegisteredListener = StudentRegisteredListener_1 = class StudentRegisteredListener {
    subscriptionsService;
    logger = new common_1.Logger(StudentRegisteredListener_1.name);
    constructor(subscriptionsService) {
        this.subscriptionsService = subscriptionsService;
    }
    async handleStudentRegistered(event) {
        try {
            await this.subscriptionsService.ensureFreeSubscription(event.studentId);
            this.logger.debug(`Assigned default Free Plan subscription for student ${event.studentId}`);
        }
        catch (error) {
            this.logger.error(`Failed to assign Free Plan subscription for student ${event.studentId}: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
};
exports.StudentRegisteredListener = StudentRegisteredListener;
__decorate([
    (0, event_emitter_1.OnEvent)(student_registered_event_1.STUDENT_REGISTERED_EVENT),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [student_registered_event_1.StudentRegisteredEvent]),
    __metadata("design:returntype", Promise)
], StudentRegisteredListener.prototype, "handleStudentRegistered", null);
exports.StudentRegisteredListener = StudentRegisteredListener = StudentRegisteredListener_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [subscriptions_service_1.SubscriptionsService])
], StudentRegisteredListener);
//# sourceMappingURL=student-registered.listener.js.map