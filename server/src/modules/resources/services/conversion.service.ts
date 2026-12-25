import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdtemp, readdir, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  STORAGE_SERVICE,
  type StorageService,
} from '../../storage/interfaces/storage-service.interface';
import { Resource } from '../entities/resource.entity';
import { ConversionStatus } from '../enums/resource.enums';

const execFileAsync = promisify(execFile);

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
  markReady(
    id: string,
    viewStorageKey: string,
    viewSizeBytes: number,
  ): Promise<void>;
  markFailedOrRetry(
    id: string,
    nextAttempts: number,
    nextStatus: ConversionStatus,
    error: string,
  ): Promise<void>;
}

@Injectable()
export class ConversionService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ConversionService.name);
  private readonly targets: ConversionTargetAdapter[] = [];
  private pollTimer: NodeJS.Timeout | null = null;
  private activeJobs = 0;

  constructor(
    @InjectRepository(Resource)
    private readonly resourcesRepository: Repository<Resource>,
    @Inject(STORAGE_SERVICE)
    private readonly storageService: StorageService,
    private readonly configService: ConfigService,
  ) {
    this.registerTarget(this.createResourceAdapter());
  }

  private createResourceAdapter(): ConversionTargetAdapter {
    return {
      name: 'resource',
      viewKeyPrefix: 'resources/view',
      recoverStuckJobs: async () => {
        const result = await this.resourcesRepository.update(
          { conversionStatus: ConversionStatus.PROCESSING },
          { conversionStatus: ConversionStatus.PENDING },
        );
        return result.affected ?? 0;
      },
      claimNextPending: async () => {
        const next = await this.resourcesRepository.findOne({
          where: { conversionStatus: ConversionStatus.PENDING },
          order: { createdAt: 'ASC' },
        });
        if (!next) return null;

        const claimed = await this.resourcesRepository.update(
          { id: next.id, conversionStatus: ConversionStatus.PENDING },
          { conversionStatus: ConversionStatus.PROCESSING },
        );
        if ((claimed.affected ?? 0) === 0) return null;

        return next;
      },
      markReady: async (id, viewStorageKey, viewSizeBytes) => {
        await this.resourcesRepository.update(
          { id },
          {
            viewStorageKey,
            viewMimeType: 'application/pdf',
            viewSizeBytes: String(viewSizeBytes),
            conversionStatus: ConversionStatus.READY,
            conversionError: null,
          },
        );
      },
      markFailedOrRetry: async (id, nextAttempts, nextStatus, error) => {
        await this.resourcesRepository.update(
          { id },
          {
            conversionAttempts: nextAttempts,
            conversionStatus: nextStatus,
            conversionError: error,
          },
        );
      },
    };
  }

  registerTarget(adapter: ConversionTargetAdapter): void {
    this.targets.push(adapter);
  }

  async onModuleInit(): Promise<void> {
    await this.recoverStuckJobs();

    const nodeEnv = this.configService.get<string>('app.nodeEnv');
    if (nodeEnv !== 'test') {
      const intervalMs =
        this.configService.get<number>('resources.conversionPollIntervalMs') ??
        5000;
      this.pollTimer = setInterval(() => {
        void this.processPendingBatch();
      }, intervalMs);
    }
  }

  onModuleDestroy(): void {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }

  /**
   * Resets any jobs left in PROCESSING after an unexpected restart back to PENDING.
   */
  async recoverStuckJobs(): Promise<number> {
    let totalRecovered = 0;
    for (const target of this.targets) {
      totalRecovered += await target.recoverStuckJobs();
    }
    if (totalRecovered > 0) {
      this.logger.warn(
        `Recovered ${totalRecovered} conversion job(s) left in PROCESSING state`,
      );
    }
    return totalRecovered;
  }

  async processPendingBatch(): Promise<void> {
    const concurrency =
      this.configService.get<number>('resources.conversionConcurrency') ?? 1;

    while (this.activeJobs < concurrency) {
      let claimedTarget: ConversionTargetAdapter | null = null;
      let claimedJob: ConversionJobItem | null = null;

      for (const target of this.targets) {
        const job = await target.claimNextPending();
        if (job) {
          claimedTarget = target;
          claimedJob = job;
          break;
        }
      }

      if (!claimedTarget || !claimedJob) {
        break;
      }

      this.activeJobs += 1;
      try {
        if (claimedTarget.name === 'resource') {
          await this.convertResource(claimedJob as Resource);
        } else {
          await this.convertTarget(claimedTarget, claimedJob);
        }
      } finally {
        this.activeJobs -= 1;
      }
    }
  }

  async convertResource(resource: Resource): Promise<void> {
    await this.convertTarget(this.targets[0], resource);
  }

  async convertTarget(
    target: ConversionTargetAdapter,
    job: ConversionJobItem,
  ): Promise<void> {
    const maxRetries =
      this.configService.get<number>('resources.conversionMaxRetries') ?? 3;
    const timeoutMs =
      this.configService.get<number>('resources.conversionTimeoutMs') ?? 120000;
    const sofficePath =
      this.configService.get<string>('resources.sofficePath') ?? 'soffice';

    let workDir: string | null = null;

    try {
      workDir = await mkdtemp(join(tmpdir(), 'srms-conv-'));
      const profileDir = join(workDir, 'lo-profile');
      const inputPath = join(workDir, `input-${randomUUID()}`);

      await this.storageService.downloadToFile(
        job.originalStorageKey,
        inputPath,
      );

      await execFileAsync(
        sofficePath,
        [
          '--headless',
          '--norestore',
          '--convert-to',
          'pdf',
          '--outdir',
          workDir,
          `-env:UserInstallation=file://${profileDir}`,
          inputPath,
        ],
        { timeout: timeoutMs },
      );

      const files = await readdir(workDir);
      const pdfName = files.find((f) => f.toLowerCase().endsWith('.pdf'));
      if (!pdfName) {
        throw new Error('LibreOffice completed without producing a PDF file');
      }

      const pdfPath = join(workDir, pdfName);
      const pdfStats = await stat(pdfPath);
      const viewStorageKey = `${target.viewKeyPrefix}/${randomUUID()}.pdf`;

      await this.storageService.uploadFromStream({
        key: viewStorageKey,
        stream: createReadStream(pdfPath),
        contentType: 'application/pdf',
        contentLength: pdfStats.size,
      });

      await target.markReady(job.id, viewStorageKey, pdfStats.size);
    } catch (error) {
      const nextAttempts = job.conversionAttempts + 1;
      const errMsg =
        error instanceof Error ? error.message : 'Unknown conversion error';
      const nextStatus =
        nextAttempts >= maxRetries
          ? ConversionStatus.FAILED
          : ConversionStatus.PENDING;

      await target.markFailedOrRetry(
        job.id,
        nextAttempts,
        nextStatus,
        errMsg.slice(0, 1000),
      );

      this.logger.error(
        `Conversion failed for ${target.name} ${job.id} (attempt ${nextAttempts}/${maxRetries}): ${errMsg}`,
      );
    } finally {
      if (workDir) {
        await rm(workDir, { recursive: true, force: true }).catch(
          () => undefined,
        );
      }
    }
  }
}
