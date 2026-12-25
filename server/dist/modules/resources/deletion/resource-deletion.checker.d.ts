import { OnModuleInit } from '@nestjs/common';
import { Repository } from 'typeorm';
import { DeletionGuardService } from '../../academic/deletion/deletion-guard.service';
import { Resource } from '../entities/resource.entity';
export declare class ResourceDeletionChecker implements OnModuleInit {
    private readonly resourcesRepository;
    private readonly deletionGuard;
    constructor(resourcesRepository: Repository<Resource>, deletionGuard: DeletionGuardService);
    onModuleInit(): void;
}
