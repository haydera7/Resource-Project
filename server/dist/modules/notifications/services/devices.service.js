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
exports.DevicesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const device_token_entity_1 = require("../entities/device-token.entity");
const notification_enums_1 = require("../enums/notification.enums");
let DevicesService = class DevicesService {
    deviceTokensRepository;
    constructor(deviceTokensRepository) {
        this.deviceTokensRepository = deviceTokensRepository;
    }
    async registerDevice(userId, token, platform = notification_enums_1.DevicePlatform.ANDROID) {
        const now = new Date();
        const existing = await this.deviceTokensRepository.findOne({
            where: { token },
        });
        if (existing) {
            existing.userId = userId;
            existing.platform = platform;
            existing.lastSeenAt = now;
            existing.revokedAt = null;
            return this.deviceTokensRepository.save(existing);
        }
        const created = this.deviceTokensRepository.create({
            userId,
            token,
            platform,
            lastSeenAt: now,
            revokedAt: null,
        });
        return this.deviceTokensRepository.save(created);
    }
    async unregisterDevice(userId, token) {
        await this.deviceTokensRepository.update({ userId, token, revokedAt: (0, typeorm_2.IsNull)() }, { revokedAt: new Date() });
    }
    async getActiveTokensForUser(userId) {
        return this.deviceTokensRepository.find({
            where: { userId, revokedAt: (0, typeorm_2.IsNull)() },
            order: { lastSeenAt: 'DESC' },
        });
    }
    async revokeTokens(tokens) {
        if (tokens.length === 0)
            return;
        await this.deviceTokensRepository.update({ token: (0, typeorm_2.In)(tokens), revokedAt: (0, typeorm_2.IsNull)() }, { revokedAt: new Date() });
    }
};
exports.DevicesService = DevicesService;
exports.DevicesService = DevicesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(device_token_entity_1.DeviceToken)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], DevicesService);
//# sourceMappingURL=devices.service.js.map