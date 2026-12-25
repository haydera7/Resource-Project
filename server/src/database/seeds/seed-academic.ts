import { Logger } from '@nestjs/common';
import { Department } from '../../modules/academic/entities/department.entity';
import { Faculty } from '../../modules/academic/entities/faculty.entity';
import dataSource from '../data-source';

interface SampleFacultySeed {
  name: string;
  description: string;
  departments: Array<{ name: string; code?: string }>;
}

const SAMPLE_FACULTIES: SampleFacultySeed[] = [
  {
    name: 'Engineering',
    description: 'Jimma Institute of Technology',
    departments: [
      { name: 'Software Engineering', code: 'SWE' },
      { name: 'Electrical Engineering', code: 'ECE' },
    ],
  },
  {
    name: 'Natural Sciences',
    description: 'College of Natural Sciences',
    departments: [
      { name: 'Computer Science', code: 'CS' },
      { name: 'Mathematics', code: 'MATH' },
    ],
  },
];

async function upsertFaculty(
  name: string,
  description: string,
): Promise<Faculty> {
  const repo = dataSource.getRepository(Faculty);
  const existing = await repo
    .createQueryBuilder('faculty')
    .where('LOWER(faculty.name) = LOWER(:name)', { name })
    .getOne();

  if (existing) {
    return existing;
  }

  return repo.save(repo.create({ name, description }));
}

async function upsertDepartment(
  facultyId: string,
  name: string,
  code?: string,
): Promise<Department> {
  const repo = dataSource.getRepository(Department);
  const existing = await repo
    .createQueryBuilder('dept')
    .where('dept.facultyId = :facultyId', { facultyId })
    .andWhere('LOWER(dept.name) = LOWER(:name)', { name })
    .getOne();

  if (existing) {
    return existing;
  }

  return repo.save(
    repo.create({
      facultyId,
      name,
      code: code ?? null,
    }),
  );
}

async function seedAcademic(): Promise<void> {
  const logger = new Logger('SeedAcademic');
  const withSamples =
    process.argv.includes('--with-samples') ||
    process.env.SEED_SAMPLE_ACADEMIC === 'true';

  await dataSource.initialize();

  try {
    await upsertFaculty(
      'Freshman',
      'Freshman Program (common first-year courses)',
    );
    logger.log('Ensured "Freshman" faculty exists.');

    if (withSamples) {
      for (const sample of SAMPLE_FACULTIES) {
        const faculty = await upsertFaculty(sample.name, sample.description);
        for (const dept of sample.departments) {
          await upsertDepartment(faculty.id, dept.name, dept.code);
        }
      }
      logger.log('Seeded sample development faculties and departments.');
    }
  } finally {
    await dataSource.destroy();
  }
}

void seedAcademic();
