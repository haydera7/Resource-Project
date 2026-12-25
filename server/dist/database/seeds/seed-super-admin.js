"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const roles_enum_1 = require("../../common/constants/roles.enum");
const user_status_enum_1 = require("../../common/constants/user-status.enum");
const password_helper_1 = require("../../common/helpers/password.helper");
const user_entity_1 = require("../../modules/users/entities/user.entity");
const data_source_1 = __importDefault(require("../data-source"));
async function seedSuperAdmin() {
    const logger = new common_1.Logger('SeedSuperAdmin');
    const email = process.env.SEED_SUPER_ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.SEED_SUPER_ADMIN_PASSWORD;
    const fullName = process.env.SEED_SUPER_ADMIN_NAME?.trim() || 'System Super Admin';
    if (!email || !password) {
        throw new Error('SEED_SUPER_ADMIN_EMAIL and SEED_SUPER_ADMIN_PASSWORD must be set');
    }
    if (!password_helper_1.PASSWORD_POLICY_REGEX.test(password)) {
        throw new Error('SEED_SUPER_ADMIN_PASSWORD does not meet password policy (min 8 chars, at least one letter and one number)');
    }
    await data_source_1.default.initialize();
    try {
        const usersRepository = data_source_1.default.getRepository(user_entity_1.User);
        const existing = await usersRepository.findOne({
            where: { email },
            withDeleted: true,
        });
        if (existing) {
            logger.log(`Super Admin (${email}) already exists; skipping seed (idempotent).`);
            return;
        }
        const passwordHash = await (0, password_helper_1.hashSecret)(password);
        const superAdmin = usersRepository.create({
            fullName,
            email,
            passwordHash,
            role: roles_enum_1.Role.SUPER_ADMIN,
            status: user_status_enum_1.UserStatus.ACTIVE,
            facultyId: null,
            departmentId: null,
        });
        await usersRepository.save(superAdmin);
        logger.log(`Super Admin (${email}) created successfully.`);
    }
    finally {
        await data_source_1.default.destroy();
    }
}
void seedSuperAdmin();
//# sourceMappingURL=seed-super-admin.js.map