import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { STORAGE_SERVICE } from '../../storage/interfaces/storage-service.interface';
import { Resource } from '../entities/resource.entity';
import { ConversionStatus } from '../enums/resource.enums';
import { ConversionService } from './conversion.service';

describe('ConversionService', () => {
  let service: ConversionService;
  let repo: {
    update: jest.Mock;
    findOne: jest.Mock;
  };
  let storage: {
    downloadToFile: jest.Mock;
    uploadFromStream: jest.Mock;
  };

  beforeEach(async () => {
    repo = {
      update: jest.fn().mockResolvedValue({ affected: 2 }),
      findOne: jest.fn().mockResolvedValue(null),
    };
    storage = {
      downloadToFile: jest.fn().mockRejectedValue(new Error('S3 read failed')),
      uploadFromStream: jest.fn(),
    };

    const configValues: Record<string, unknown> = {
      'app.nodeEnv': 'test',
      'resources.conversionConcurrency': 1,
      'resources.conversionTimeoutMs': 5000,
      'resources.conversionMaxRetries': 3,
      'resources.conversionPollIntervalMs': 5000,
      'resources.sofficePath': 'soffice',
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConversionService,
        { provide: getRepositoryToken(Resource), useValue: repo },
        { provide: STORAGE_SERVICE, useValue: storage },
        {
          provide: ConfigService,
          useValue: { get: jest.fn((k: string) => configValues[k]) },
        },
      ],
    }).compile();

    service = module.get(ConversionService);
  });

  it('recovers jobs left in PROCESSING after restart', async () => {
    const recovered = await service.recoverStuckJobs();
    expect(recovered).toBe(2);
    expect(repo.update).toHaveBeenCalledWith(
      { conversionStatus: ConversionStatus.PROCESSING },
      { conversionStatus: ConversionStatus.PENDING },
    );
  });

  it('re-queues to PENDING on failure below max retries and sets FAILED at max retries', async () => {
    await service.convertResource({
      id: 'res-1',
      originalStorageKey: 'resources/original/a.docx',
      conversionAttempts: 0,
    } as Resource);

    expect(repo.update).toHaveBeenCalledWith(
      { id: 'res-1' },
      expect.objectContaining({
        conversionAttempts: 1,
        conversionStatus: ConversionStatus.PENDING,
      }),
    );

    await service.convertResource({
      id: 'res-1',
      originalStorageKey: 'resources/original/a.docx',
      conversionAttempts: 2,
    } as Resource);

    expect(repo.update).toHaveBeenCalledWith(
      { id: 'res-1' },
      expect.objectContaining({
        conversionAttempts: 3,
        conversionStatus: ConversionStatus.FAILED,
      }),
    );
  });
});
