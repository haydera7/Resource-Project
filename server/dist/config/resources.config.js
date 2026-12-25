"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resourcesConfig = void 0;
const config_1 = require("@nestjs/config");
exports.resourcesConfig = (0, config_1.registerAs)('resources', () => ({
    maxDocBytes: Number.parseInt(process.env.RESOURCE_MAX_DOC_MB ?? '50', 10) * 1024 * 1024,
    maxImageBytes: Number.parseInt(process.env.RESOURCE_MAX_IMAGE_MB ?? '10', 10) *
        1024 *
        1024,
    maxVideoBytes: Number.parseInt(process.env.RESOURCE_MAX_VIDEO_MB ?? '500', 10) *
        1024 *
        1024,
    conversionConcurrency: Number.parseInt(process.env.CONVERSION_CONCURRENCY ?? '1', 10),
    conversionTimeoutMs: Number.parseInt(process.env.CONVERSION_TIMEOUT_MS ?? '120000', 10),
    conversionMaxRetries: Number.parseInt(process.env.CONVERSION_MAX_RETRIES ?? '3', 10),
    conversionPollIntervalMs: Number.parseInt(process.env.CONVERSION_POLL_INTERVAL_MS ?? '5000', 10),
    sofficePath: process.env.SOFFICE_PATH ?? 'soffice',
}));
//# sourceMappingURL=resources.config.js.map