import { OnModuleInit } from '@nestjs/common';
import { Repository } from 'typeorm';
import { DeletionGuardService } from '../../academic/deletion/deletion-guard.service';
import { Examination } from '../entities/examination.entity';
export declare class ExaminationDeletionChecker implements OnModuleInit {
    private readonly examinationsRepository;
    private readonly deletionGuard;
    constructor(examinationsRepository: Repository<Examination>, deletionGuard: DeletionGuardService);
    onModuleInit(): void;
}
