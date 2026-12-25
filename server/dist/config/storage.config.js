"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.storageConfig = void 0;
const config_1 = require("@nestjs/config");
exports.storageConfig = (0, config_1.registerAs)('storage', () => ({
    endpoint: process.env.STORAGE_ENDPOINT ?? 'http://localhost:9000',
    region: process.env.STORAGE_REGION ?? 'us-east-1',
    accessKey: process.env.STORAGE_ACCESS_KEY ?? '',
    secretKey: process.env.STORAGE_SECRET_KEY ?? '',
    bucket: process.env.STORAGE_BUCKET ?? 'srms-private',
    forcePathStyle: process.env.STORAGE_FORCE_PATH_STYLE === 'true',
    signedUrlExpiresIn: Number.parseInt(process.env.STORAGE_SIGNED_URL_EXPIRES_IN ?? '300', 10),
}));
//# sourceMappingURL=storage.config.js.map