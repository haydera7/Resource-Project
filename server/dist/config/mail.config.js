"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mailConfig = void 0;
const config_1 = require("@nestjs/config");
exports.mailConfig = (0, config_1.registerAs)('mail', () => ({
    host: process.env.SMTP_HOST ?? '',
    port: Number.parseInt(process.env.SMTP_PORT ?? '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER ?? '',
    pass: process.env.SMTP_PASS ?? '',
    from: process.env.SMTP_FROM ?? 'SRMS <noreply@srms.ju.edu.et>',
}));
//# sourceMappingURL=mail.config.js.map