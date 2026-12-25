import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { DeletionGuardService } from '../../academic/deletion/deletion-guard.service';
import { Examination } from '../entities/examination.entity';

@Injectable()
export class ExaminationDeletionChecker implements OnModuleInit {
  constructor(
    @InjectRepository(Examination)
    private readonly examinationsRepository: Repository<Examination>,
    private readonly deletionGuard: DeletionGuardService,
  ) {}

  onModuleInit(): void {
    this.deletionGuard.registerChecker({
      entityType: 'department',
      check: async (departmentId: string) => {
        const count = await this.examinationsRepository.count({
          where: { departmentId, deletedAt: IsNull() },
        });
        return count > 0 ? { label: 'examination(s)', count } : null;
      },
    });

    this.deletionGuard.registerChecker({
      entityType: 'course',
      check: async (courseId: string) => {
        const count = await this.examinationsRepository.count({
          where: { courseId, deletedAt: IsNull() },
        });
        return count > 0 ? { label: 'examination(s)', count } : null;
      },
    });
  }
}
