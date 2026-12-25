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
var SubscriptionExpiryJob_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionExpiryJob = void 0;
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const schedule_1 = require("@nestjs/schedule");
const typeorm_1 = require("typeorm");
const subscription_status_enum_1 = require("../enums/subscription-status.enum");
const subscription_events_1 = require("../events/subscription.events");
let SubscriptionExpiryJob = SubscriptionExpiryJob_1 = class SubscriptionExpiryJob {
    dataSource;
    eventEmitter;
    logger = new common_1.Logger(SubscriptionExpiryJob_1.name);
    constructor(dataSource, eventEmitter) {
        this.dataSource = dataSource;
        this.eventEmitter = eventEmitter;
    }
    async expireOverdueSubscriptions() {
        const expiredRows = await this.dataSource.query(`
      UPDATE "subscriptions"
      SET "status" = $1::"subscription_status_enum",
          "updated_at" = now()
      WHERE "status" = $2::"subscription_status_enum"
        AND "expires_at" IS NOT NULL
        AND "expires_at" <= now()
      RETURNING "id", "student_id", "plan_id", "expires_at"
      `, [subscription_status_enum_1.SubscriptionStatus.EXPIRED, subscription_status_enum_1.SubscriptionStatus.ACTIVE]);
        for (const row of expiredRows) {
            this.eventEmitter.emit(subscription_events_1.SUBSCRIPTION_EXPIRED_EVENT, new subscription_events_1.SubscriptionExpiredEvent(row.id, row.student_id, row.plan_id, new Date(row.expires_at)));
        }
        if (expiredRows.length > 0) {
            this.logger.log(`Expired ${expiredRows.length} overdue subscription(s)`);
        }
        return expiredRows.length;
    }
};
exports.SubscriptionExpiryJob = SubscriptionExpiryJob;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_HOUR),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SubscriptionExpiryJob.prototype, "expireOverdueSubscriptions", null);
exports.SubscriptionExpiryJob = SubscriptionExpiryJob = SubscriptionExpiryJob_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeorm_1.DataSource,
        event_emitter_1.EventEmitter2])
], SubscriptionExpiryJob);
//# sourceMappingURL=subscription-expiry.job.js.map