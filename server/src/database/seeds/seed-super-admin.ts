import { Logger } from '@nestjs/common';
import { Role } from '../../common/constants/roles.enum';
import { UserStatus } from '../../common/constants/user-status.enum';
import {
  hashSecret,
  PASSWORD_POLICY_REGEX,
} from '../../common/helpers/password.helper';
import { User } from '../../modules/users/entities/user.entity';
import dataSource from '../data-source';

async function seedSuperAdmin(): Promise<void> {
  const logger = new Logger('SeedSuperAdmin');

  const email = process.env.SEED_SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_SUPER_ADMIN_PASSWORD;
  const fullName =
    process.env.SEED_SUPER_ADMIN_NAME?.trim() || 'System Super Admin';

  if (!email || !password) {
    throw new Error(
      'SEED_SUPER_ADMIN_EMAIL and SEED_SUPER_ADMIN_PASSWORD must be set',
    );
  }

  if (!PASSWORD_POLICY_REGEX.test(password)) {
    throw new Error(
      'SEED_SUPER_ADMIN_PASSWORD does not meet password policy (min 8 chars, at least one letter and one number)',
    );
  }

  await dataSource.initialize();

  try {
    const usersRepository = dataSource.getRepository(User);
    const existing = await usersRepository.findOne({
      where: { email },
      withDeleted: true,
    });

    if (existing) {
      logger.log(
        `Super Admin (${email}) already exists; skipping seed (idempotent).`,
      );
      return;
    }

    const passwordHash = await hashSecret(password);
    const superAdmin = usersRepository.create({
      fullName,
      email,
      passwordHash,
      role: Role.SUPER_ADMIN,
      status: UserStatus.ACTIVE,
      facultyId: null,
      departmentId: null,
    });

    await usersRepository.save(superAdmin);
    logger.log(`Super Admin (${email}) created successfully.`);
  } finally {
    await dataSource.destroy();
  }
}

void seedSuperAdmin();
