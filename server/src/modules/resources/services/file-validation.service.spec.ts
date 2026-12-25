import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { BadRequestException, PayloadTooLargeException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileKind } from '../enums/resource.enums';
import { FileValidationService } from './file-validation.service';

describe('FileValidationService', () => {
  let service: FileValidationService;
  let tempDir: string;

  beforeAll(async () => {
    tempDir = await mkdtemp(join(tmpdir(), 'srms-val-test-'));
    const configValues: Record<string, number> = {
      'resources.maxDocBytes': 1024,
      'resources.maxImageBytes': 512,
      'resources.maxVideoBytes': 2048,
    };
    service = new FileValidationService({
      get: jest.fn((key: string) => configValues[key]),
    } as unknown as ConfigService);
  });

  afterAll(async () => {
    await rm(tempDir, { recursive: true, force: true });
  });

  function makeMulterFile(
    path: string,
    originalname: string,
    mimetype: string,
    size: number,
  ): Express.Multer.File {
    return {
      fieldname: 'file',
      originalname,
      encoding: '7bit',
      mimetype,
      size,
      destination: tempDir,
      filename: 'tmp',
      path,
      buffer: Buffer.alloc(0),
      stream: undefined as never,
    };
  }

  it('rejects disallowed extensions', async () => {
    const filePath = join(tempDir, 'script.exe');
    await writeFile(filePath, Buffer.from('MZ1234'));

    await expect(
      service.validateTempFile(
        makeMulterFile(filePath, 'script.exe', 'application/octet-stream', 6),
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects files whose magic bytes do not match declared PDF', async () => {
    const filePath = join(tempDir, 'fake.pdf');
    await writeFile(filePath, Buffer.from('NOT-A-PDF-HEADER'));

    await expect(
      service.validateTempFile(
        makeMulterFile(filePath, 'fake.pdf', 'application/pdf', 16),
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects oversized files', async () => {
    const filePath = join(tempDir, 'big.pdf');
    await writeFile(filePath, Buffer.from('%PDF-1.7\ncontent'));

    await expect(
      service.validateTempFile(
        makeMulterFile(filePath, 'big.pdf', 'application/pdf', 5000),
      ),
    ).rejects.toThrow(PayloadTooLargeException);
  });

  it('rejects empty files', async () => {
    const filePath = join(tempDir, 'empty.pdf');
    await writeFile(filePath, Buffer.alloc(0));

    await expect(
      service.validateTempFile(
        makeMulterFile(filePath, 'empty.pdf', 'application/pdf', 0),
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('accepts valid PDF and sanitizes display filename', async () => {
    const filePath = join(tempDir, 'valid.pdf');
    await writeFile(filePath, Buffer.from('%PDF-1.7\n%valid'));

    const res = await service.validateTempFile(
      makeMulterFile(filePath, '../../Lecture 1?.pdf', 'application/pdf', 16),
    );

    expect(res.spec.fileKind).toBe(FileKind.DOCUMENT);
    expect(res.sanitizedOriginalName).toBe('Lecture 1_.pdf');
  });
});
