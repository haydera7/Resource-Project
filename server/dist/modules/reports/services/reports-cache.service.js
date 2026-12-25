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
exports.ReportsCacheService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let ReportsCacheService = class ReportsCacheService {
    store = new Map();
    ttlMs;
    constructor(configService) {
        this.ttlMs = configService.get('reports.cacheTtlMs', 30000);
    }
    async getOrSet(key, loader) {
        if (this.ttlMs <= 0) {
            return loader();
        }
        const now = Date.now();
        const existing = this.store.get(key);
        if (existing && existing.expiresAt > now) {
            return existing.value;
        }
        const value = await loader();
        this.store.set(key, { value, expiresAt: now + this.ttlMs });
        return value;
    }
    clear() {
        this.store.clear();
    }
};
exports.ReportsCacheService = ReportsCacheService;
exports.ReportsCacheService = ReportsCacheService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], ReportsCacheService);
//# sourceMappingURL=reports-cache.service.js.map