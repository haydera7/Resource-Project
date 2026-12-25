import { Logger } from '@nestjs/common';
import { Category } from '../../modules/resources/entities/category.entity';
import dataSource from '../data-source';

interface InitialCategorySeed {
  name: string;
  isSystem: boolean;
}

const INITIAL_CATEGORIES: InitialCategorySeed[] = [
  { name: 'Lecture Notes', isSystem: false },
  { name: 'Assignments', isSystem: false },
  { name: 'Projects', isSystem: false },
  { name: 'Presentations', isSystem: false },
  { name: 'Tutorials', isSystem: false },
  { name: 'Reference Materials', isSystem: false },
  { name: 'Previous Examinations', isSystem: true },
  { name: 'Other', isSystem: false },
];

async function seedCategories(): Promise<void> {
  const logger = new Logger('SeedCategories');
  await dataSource.initialize();

  try {
    const repo = dataSource.getRepository(Category);

    for (const item of INITIAL_CATEGORIES) {
      const existing = await repo
        .createQueryBuilder('cat')
        .where('LOWER(cat.name) = LOWER(:name)', { name: item.name })
        .getOne();

      if (existing) {
        if (item.isSystem && !existing.isSystem) {
          existing.isSystem = true;
          await repo.save(existing);
        }
        continue;
      }

      await repo.save(
        repo.create({
          name: item.name,
          isActive: true,
          isSystem: item.isSystem,
        }),
      );
    }

    logger.log('Ensured all 8 initial resource categories exist.');
  } finally {
    await dataSource.destroy();
  }
}

void seedCategories();
