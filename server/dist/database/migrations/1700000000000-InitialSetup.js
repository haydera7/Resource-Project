"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InitialSetup1700000000000 = void 0;
class InitialSetup1700000000000 {
    name = 'InitialSetup1700000000000';
    async up(queryRunner) {
        await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
    }
    async down(queryRunner) {
        await queryRunner.query('DROP EXTENSION IF EXISTS "uuid-ossp"');
    }
}
exports.InitialSetup1700000000000 = InitialSetup1700000000000;
//# sourceMappingURL=1700000000000-InitialSetup.js.map