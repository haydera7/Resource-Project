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
var FirebasePushProvider_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FirebasePushProvider = void 0;
const node_fs_1 = require("node:fs");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const app_1 = require("firebase-admin/app");
const messaging_1 = require("firebase-admin/messaging");
const INVALID_TOKEN_CODES = new Set([
    'messaging/registration-token-not-registered',
    'messaging/invalid-registration-token',
]);
let FirebasePushProvider = FirebasePushProvider_1 = class FirebasePushProvider {
    logger = new common_1.Logger(FirebasePushProvider_1.name);
    app;
    constructor(configService) {
        const credential = FirebasePushProvider_1.loadCredential(configService);
        const existing = (0, app_1.getApps)().find((a) => a.name === 'srms-fcm');
        this.app = existing ?? (0, app_1.initializeApp)({ credential }, 'srms-fcm');
        this.logger.log('Initialized FirebasePushProvider');
    }
    static hasCredentials(configService) {
        const path = configService.get('fcm.serviceAccountPath', '').trim();
        const base64 = configService
            .get('fcm.serviceAccountBase64', '')
            .trim();
        const projectId = configService.get('fcm.projectId', '').trim();
        const clientEmail = configService.get('fcm.clientEmail', '').trim();
        const privateKey = configService.get('fcm.privateKey', '').trim();
        return Boolean(path || base64 || (projectId && clientEmail && privateKey));
    }
    static loadCredential(configService) {
        const path = configService.get('fcm.serviceAccountPath', '').trim();
        if (path) {
            if (!(0, node_fs_1.existsSync)(path)) {
                throw new Error(`FCM service account file not found at: ${path}`);
            }
            const json = JSON.parse((0, node_fs_1.readFileSync)(path, 'utf8'));
            return (0, app_1.cert)(json);
        }
        const base64 = configService
            .get('fcm.serviceAccountBase64', '')
            .trim();
        if (base64) {
            const json = JSON.parse(Buffer.from(base64, 'base64').toString('utf8'));
            return (0, app_1.cert)(json);
        }
        return (0, app_1.cert)({
            projectId: configService.get('fcm.projectId', ''),
            clientEmail: configService.get('fcm.clientEmail', ''),
            privateKey: configService.get('fcm.privateKey', ''),
        });
    }
    async sendMulticast(message) {
        if (message.tokens.length === 0) {
            return { successCount: 0, failedCount: 0, invalidTokens: [] };
        }
        const response = await (0, messaging_1.getMessaging)(this.app).sendEachForMulticast({
            tokens: message.tokens,
            notification: {
                title: message.title,
                body: message.body,
            },
            data: message.data,
            android: {
                priority: 'high',
            },
        });
        const invalidTokens = [];
        const errors = [];
        response.responses.forEach((res, idx) => {
            if (!res.success && res.error) {
                const code = res.error.code;
                if (INVALID_TOKEN_CODES.has(code)) {
                    invalidTokens.push(message.tokens[idx]);
                }
                else {
                    errors.push(`${code}: ${res.error.message}`);
                }
            }
        });
        return {
            successCount: response.successCount,
            failedCount: response.failureCount,
            invalidTokens,
            errorMessage: errors.length > 0 ? errors.join('; ') : undefined,
        };
    }
};
exports.FirebasePushProvider = FirebasePushProvider;
exports.FirebasePushProvider = FirebasePushProvider = FirebasePushProvider_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], FirebasePushProvider);
//# sourceMappingURL=firebase-push.provider.js.map