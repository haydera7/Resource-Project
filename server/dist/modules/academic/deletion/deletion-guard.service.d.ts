import { OnModuleInit } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Course } from '../entities/course.entity';
import { Department } from '../entities/department.entity';
export type AcademicEntityType = 'faculty' | 'department' | 'course' | 'plan' | 'bank_account';
export interface DeletionDependency {
    label: string;
    count: number;
}
export interface DeletionDependencyChecker {
    readonly entityType: AcademicEntityType;
    check(entityId: string): Promise<DeletionDependency | null>;
}
export declare class DeletionGuardService implements OnModuleInit {
    private readonly departmentsRepository;
    private readonly coursesRepository;
    private readonly usersRepository;
    private readonly checkers;
    constructor(departmentsRepository: Repository<Department>, coursesRepository: Repository<Course>, usersRepository: Repository<User>);
    onModuleInit(): void;
    registerChecker(checker: DeletionDependencyChecker): void;
    assertCanDelete(entityType: AcademicEntityType, entityId: string): Promise<void>;
}
