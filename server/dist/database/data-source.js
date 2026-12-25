"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dataSourceOptions = void 0;
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const typeorm_1 = require("typeorm");
const envPath = (0, node_path_1.resolve)(process.cwd(), '.env');
if ((0, node_fs_1.existsSync)(envPath)) {
    process.loadEnvFile(envPath);
}
exports.dataSourceOptions = {
    type: 'postgres',
    host: process.env.DB_HOST ?? 'localhost',
    port: Number.parseInt(process.env.DB_PORT ?? '5432', 10),
    username: process.env.DB_USERNAME ?? 'srms',
    password: process.env.DB_PASSWORD ?? 'srms_dev_password',
    database: process.env.DB_NAME ?? 'srms_db',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
    entities: [(0, node_path_1.join)(__dirname, '..', '**', '*.entity.{ts,js}')],
    migrations: [(0, node_path_1.join)(__dirname, 'migrations', '*.{ts,js}')],
    synchronize: false,
    logging: process.env.NODE_ENV === 'development',
};
const dataSource = new typeorm_1.DataSource(exports.dataSourceOptions);
exports.default = dataSource;
//# sourceMappingURL=data-source.js.map