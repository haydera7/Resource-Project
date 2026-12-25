import { OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { type StorageService } from '../../storage/interfaces/storage-service.interface';
import { Resource } from '../entities/resource.entity';
import { ConversionStatus } from '../enums/resource.enums';
export interface ConversionJobItem {
    id: string;
    originalStorageKey: string;
    conversionAttempts: number;
}
export interface ConversionTargetAdapter {
    readonly name: string;
    readonly viewKeyPrefix: string;
    recoverStuckJobs(): Promise<number>;
    claimNextPending(): Promise<ConversionJobItem | null>;
    markReady(id: string, viewStorageKey: string, viewSizeBytes: number): Promise<void>;
    markFailedOrRetry(id: string, nextAttempts: number, nextStatus: ConversionStatus, error: string): Promise<void>;
}
export declare class ConversionService implements OnModuleInit, OnModuleDestroy {
    private readonly resourcesRepository;
    private readonly storageService;
    private readonly configService;
    private readonly logger;
    private readonly targets;
    private pollTimer;
    private activeJobs;
    constructor(resourcesRepository: Repository<Resource>, storageService: StorageService, configService: ConfigService);
    private createResourceAdapter;
    registerTarget(adapter: ConversionTargetAdapter): void;
    onModuleInit(): Promise<void>;
    onModuleDestroy(): void;
    recoverStuckJobs(): Promise<number>;
    processPendingBatch(): Promise<void>;
    convertResource(resource: Resource): Promise<void>;
    convertTarget(target: ConversionTargetAdapter, job: ConversionJobItem): Promise<void>;
}
