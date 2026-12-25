import { ConflictException, Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Course } from '../entities/course.entity';
import { Department } from '../entities/department.entity';

export type AcademicEntityType =
  'faculty' | 'department' | 'course' | 'plan' | 'bank_account';

export interface DeletionDependency {
  label: string;
  count: number;
}

export interface DeletionDependencyChecker {
  readonly entityType: AcademicEntityType;
  check(entityId: string): Promise<DeletionDependency | null>;
}

@Injectable()
export class DeletionGuardService implements OnModuleInit {
  private readonly checkers: DeletionDependencyChecker[] = [];

  constructor(
    @InjectRepository(Department)
    private readonly departmentsRepository: Repository<Department>,
    @InjectRepository(Course)
    private readonly coursesRepository: Repository<Course>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  onModuleInit(): void {
    // Built-in academic & user dependency checkers.
    // Later modules (e.g. Resources, Examinations) register their own
    // checkers via registerChecker() without modifying AcademicModule.
    this.registerChecker({
      entityType: 'faculty',
      check: async (facultyId: string) => {
        const count = await this.departmentsRepository.count({
          where: { facultyId },
        });
        return count > 0 ? { label: 'department(s)', count } : null;
      },
    });

    this.registerChecker({
      entityType: 'faculty',
      check: async (facultyId: string) => {
        const count = await this.usersRepository.count({
          where: { facultyId, deletedAt: IsNull() },
        });
        return count > 0 ? { label: 'user(s)', count } : null;
      },
    });

    this.registerChecker({
      entityType: 'department',
      check: async (departmentId: string) => {
        const count = await this.coursesRepository.count({
          where: { departmentId },
        });
        return count > 0 ? { label: 'course(s)', count } : null;
      },
    });

    this.registerChecker({
      entityType: 'department',
      check: async (departmentId: string) => {
        const count = await this.usersRepository.count({
          where: { departmentId, deletedAt: IsNull() },
        });
        return count > 0 ? { label: 'student(s)', count } : null;
      },
    });
  }

  registerChecker(checker: DeletionDependencyChecker): void {
    this.checkers.push(checker);
  }

  async assertCanDelete(
    entityType: AcademicEntityType,
    entityId: string,
  ): Promise<void> {
    const matching = this.checkers.filter((c) => c.entityType === entityType);
    const results = await Promise.all(matching.map((c) => c.check(entityId)));
    const blocking = results.filter(
      (dep): dep is DeletionDependency => dep !== null && dep.count > 0,
    );

    if (blocking.length > 0) {
      const summary = blocking
        .map((dep) => `${dep.count} ${dep.label}`)
        .join(', ');
      throw new ConflictException(
        `Cannot delete ${entityType} because it has dependent ${summary}`,
      );
    }
  }
}
