import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { DeletionGuardService } from '../../academic/deletion/deletion-guard.service';
import { Resource } from '../entities/resource.entity';

@Injectable()
export class ResourceDeletionChecker implements OnModuleInit {
  constructor(
    @InjectRepository(Resource)
    private readonly resourcesRepository: Repository<Resource>,
    private readonly deletionGuard: DeletionGuardService,
  ) {}

  onModuleInit(): void {
    this.deletionGuard.registerChecker({
      entityType: 'department',
      check: async (departmentId: string) => {
        const count = await this.resourcesRepository.count({
          where: { departmentId, deletedAt: IsNull() },
        });
        return count > 0 ? { label: 'resource(s)', count } : null;
      },
    });
  }
}
