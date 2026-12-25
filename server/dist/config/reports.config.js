"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reportsConfig = void 0;
const config_1 = require("@nestjs/config");
exports.reportsConfig = (0, config_1.registerAs)('reports', () => ({
    cacheTtlMs: Number.parseInt(process.env.REPORTS_CACHE_TTL_MS ?? '30000', 10),
}));
//# sourceMappingURL=reports.config.js.map