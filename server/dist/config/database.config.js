"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.databaseConfig = void 0;
const config_1 = require("@nestjs/config");
exports.databaseConfig = (0, config_1.registerAs)('database', () => ({
    host: process.env.DB_HOST ?? 'localhost',
    port: Number.parseInt(process.env.DB_PORT ?? '5432', 10),
    username: process.env.DB_USERNAME ?? 'srms',
    password: process.env.DB_PASSWORD ?? 'srms_dev_password',
    name: process.env.DB_NAME ?? 'srms_db',
    ssl: process.env.DB_SSL === 'true',
}));
//# sourceMappingURL=database.config.js.map