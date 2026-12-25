import { createHash, randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { rm, stat } from 'node:fs/promises';
import { Readable } from 'node:stream';
import {
  BadRequestException,
  Inject,
  Injectable,
  PayloadTooLargeException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import sharp from 'sharp';
import { FileKind } from '../../resources/enums/resource.enums';
import { FileValidationService } from '../../resources/services/file-validation.service';
import {
  STORAGE_SERVICE,
  type StorageService,
} from '../../storage/interfaces/storage-service.interface';

export interface ProcessedReceiptResult {
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
}

@Injectable()
export class ReceiptProcessorService {
  private readonly receiptMaxBytes: number;

  constructor(
    private readonly configService: ConfigService,
    private readonly fileValidation: FileValidationService,
    @Inject(STORAGE_SERVICE)
    private readonly storageService: StorageService,
  ) {
    this.receiptMaxBytes = this.configService.getOrThrow<number>(
      'payments.receiptMaxBytes',
    );
  }

  async processAndStore(
    file: Express.Multer.File,
  ): Promise<ProcessedReceiptResult> {
    try {
      const info = await stat(file.path);
      if (info.size <= 0) {
        throw new BadRequestException('Receipt file cannot be empty');
      }
      if (info.size > this.receiptMaxBytes) {
        const maxMb = Math.round(this.receiptMaxBytes / (1024 * 1024));
        throw new PayloadTooLargeException(
          `Receipt image exceeds maximum allowed size of ${maxMb} MB`,
        );
      }

      const spec = await this.fileValidation.validateTempFile(file, [
        FileKind.IMAGE,
      ]);

      const sha256 = await this.computeSha256(file.path);

      const pipeline = sharp(file.path).rotate().resize({
        width: 2000,
        height: 2000,
        fit: 'inside',
        withoutEnlargement: true,
      });

      let outputBuffer: Buffer;
      let outputMime: string;
      let outputExt: string;

      if (spec.extension === '.png') {
        outputBuffer = await pipeline.png().toBuffer();
        outputMime = 'image/png';
        outputExt = 'png';
      } else if (spec.extension === '.webp') {
        outputBuffer = await pipeline.webp({ quality: 88 }).toBuffer();
        outputMime = 'image/webp';
        outputExt = 'webp';
      } else {
        outputBuffer = await pipeline.jpeg({ quality: 88 }).toBuffer();
        outputMime = 'image/jpeg';
        outputExt = 'jpg';
      }

      const storageKey = `payments/receipts/${randomUUID()}.${outputExt}`;

      await this.storageService.uploadFromStream({
        key: storageKey,
        stream: Readable.from(outputBuffer),
        contentType: outputMime,
        contentLength: outputBuffer.length,
      });

      return {
        storageKey,
        mimeType: outputMime,
        sizeBytes: outputBuffer.length,
        sha256,
      };
    } finally {
      await rm(file.path, { force: true }).catch(() => undefined);
    }
  }

  private async computeSha256(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const hash = createHash('sha256');
      const stream = createReadStream(filePath);
      stream.on('data', (chunk) => hash.update(chunk));
      stream.on('end', () => resolve(hash.digest('hex')));
      stream.on('error', reject);
    });
  }
}
