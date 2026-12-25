import { open } from 'node:fs/promises';
import { basename, extname } from 'node:path';
import {
  BadRequestException,
  Injectable,
  PayloadTooLargeException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileKind } from '../enums/resource.enums';

type MagicFamily =
  'pdf' | 'ole2' | 'zip' | 'jpg' | 'png' | 'webp' | 'mp4' | 'webm';
type SizeLimitKey = 'maxDocBytes' | 'maxImageBytes' | 'maxVideoBytes';

export interface AllowedFileTypeSpec {
  extension: string;
  mimeTypes: string[];
  fileKind: FileKind;
  magicFamily: MagicFamily;
  sizeLimitKey: SizeLimitKey;
  requiresConversion: boolean;
}

export const ALLOWED_FILE_TYPES: Record<string, AllowedFileTypeSpec> = {
  '.pdf': {
    extension: '.pdf',
    mimeTypes: ['application/pdf'],
    fileKind: FileKind.DOCUMENT,
    magicFamily: 'pdf',
    sizeLimitKey: 'maxDocBytes',
    requiresConversion: false,
  },
  '.doc': {
    extension: '.doc',
    mimeTypes: ['application/msword'],
    fileKind: FileKind.DOCUMENT,
    magicFamily: 'ole2',
    sizeLimitKey: 'maxDocBytes',
    requiresConversion: true,
  },
  '.docx': {
    extension: '.docx',
    mimeTypes: [
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
    fileKind: FileKind.DOCUMENT,
    magicFamily: 'zip',
    sizeLimitKey: 'maxDocBytes',
    requiresConversion: true,
  },
  '.ppt': {
    extension: '.ppt',
    mimeTypes: ['application/vnd.ms-powerpoint'],
    fileKind: FileKind.PRESENTATION,
    magicFamily: 'ole2',
    sizeLimitKey: 'maxDocBytes',
    requiresConversion: true,
  },
  '.pptx': {
    extension: '.pptx',
    mimeTypes: [
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    ],
    fileKind: FileKind.PRESENTATION,
    magicFamily: 'zip',
    sizeLimitKey: 'maxDocBytes',
    requiresConversion: true,
  },
  '.jpg': {
    extension: '.jpg',
    mimeTypes: ['image/jpeg'],
    fileKind: FileKind.IMAGE,
    magicFamily: 'jpg',
    sizeLimitKey: 'maxImageBytes',
    requiresConversion: false,
  },
  '.jpeg': {
    extension: '.jpeg',
    mimeTypes: ['image/jpeg'],
    fileKind: FileKind.IMAGE,
    magicFamily: 'jpg',
    sizeLimitKey: 'maxImageBytes',
    requiresConversion: false,
  },
  '.png': {
    extension: '.png',
    mimeTypes: ['image/png'],
    fileKind: FileKind.IMAGE,
    magicFamily: 'png',
    sizeLimitKey: 'maxImageBytes',
    requiresConversion: false,
  },
  '.webp': {
    extension: '.webp',
    mimeTypes: ['image/webp'],
    fileKind: FileKind.IMAGE,
    magicFamily: 'webp',
    sizeLimitKey: 'maxImageBytes',
    requiresConversion: false,
  },
  '.mp4': {
    extension: '.mp4',
    mimeTypes: ['video/mp4'],
    fileKind: FileKind.VIDEO,
    magicFamily: 'mp4',
    sizeLimitKey: 'maxVideoBytes',
    requiresConversion: false,
  },
  '.webm': {
    extension: '.webm',
    mimeTypes: ['video/webm'],
    fileKind: FileKind.VIDEO,
    magicFamily: 'webm',
    sizeLimitKey: 'maxVideoBytes',
    requiresConversion: false,
  },
};

export interface ValidatedFileInfo {
  spec: AllowedFileTypeSpec;
  sanitizedOriginalName: string;
  extension: string;
  mimeType: string;
  sizeBytes: number;
}

@Injectable()
export class FileValidationService {
  constructor(private readonly configService: ConfigService) {}

  sanitizeDisplayFilename(originalName: string): string {
    const base = basename(originalName || 'file');
    const cleaned = base.replace(/[^\w.\- ()]/g, '_').trim();
    return (cleaned || 'file').slice(0, 255);
  }

  async validateTempFile(
    file: Express.Multer.File,
    allowedKinds?: FileKind[],
  ): Promise<ValidatedFileInfo> {
    if (!file || !file.path) {
      throw new BadRequestException('File is required');
    }

    if (file.size <= 0) {
      throw new BadRequestException('Uploaded file cannot be empty');
    }

    const ext = extname(file.originalname || '').toLowerCase();
    const spec = ALLOWED_FILE_TYPES[ext];
    if (!spec || (allowedKinds && !allowedKinds.includes(spec.fileKind))) {
      throw new BadRequestException(
        `Unsupported file extension "${ext || 'none'}"`,
      );
    }

    const declaredMime = (file.mimetype || '').toLowerCase();
    if (!spec.mimeTypes.includes(declaredMime)) {
      throw new BadRequestException(
        `MIME type "${declaredMime}" does not match extension "${ext}"`,
      );
    }

    const maxBytes = this.getMaxBytes(spec.sizeLimitKey);
    if (file.size > maxBytes) {
      const maxMb = Math.round(maxBytes / (1024 * 1024));
      throw new PayloadTooLargeException(
        `File exceeds maximum allowed size of ${maxMb} MB for ${spec.fileKind}`,
      );
    }

    const header = await this.readMagicBytes(file.path, 16);
    if (!this.matchesMagicFamily(header, spec.magicFamily)) {
      throw new BadRequestException(
        `File content does not match declared ${ext} format`,
      );
    }

    return {
      spec,
      sanitizedOriginalName: this.sanitizeDisplayFilename(file.originalname),
      extension: ext,
      mimeType: declaredMime,
      sizeBytes: file.size,
    };
  }

  private getMaxBytes(key: SizeLimitKey): number {
    const configVal = this.configService.get<number>(`resources.${key}`);
    if (configVal && configVal > 0) {
      return configVal;
    }
    switch (key) {
      case 'maxImageBytes':
        return 10 * 1024 * 1024;
      case 'maxVideoBytes':
        return 500 * 1024 * 1024;
      case 'maxDocBytes':
      default:
        return 50 * 1024 * 1024;
    }
  }

  private async readMagicBytes(
    filePath: string,
    length: number,
  ): Promise<Buffer> {
    const handle = await open(filePath, 'r');
    try {
      const buffer = Buffer.alloc(length);
      const { bytesRead } = await handle.read(buffer, 0, length, 0);
      return buffer.subarray(0, bytesRead);
    } finally {
      await handle.close();
    }
  }

  private matchesMagicFamily(buf: Buffer, family: MagicFamily): boolean {
    switch (family) {
      case 'pdf':
        return (
          buf.length >= 5 && buf.subarray(0, 5).toString('ascii') === '%PDF-'
        );
      case 'png':
        return (
          buf.length >= 8 &&
          buf[0] === 0x89 &&
          buf[1] === 0x50 &&
          buf[2] === 0x4e &&
          buf[3] === 0x47 &&
          buf[4] === 0x0d &&
          buf[5] === 0x0a &&
          buf[6] === 0x1a &&
          buf[7] === 0x0a
        );
      case 'jpg':
        return (
          buf.length >= 3 &&
          buf[0] === 0xff &&
          buf[1] === 0xd8 &&
          buf[2] === 0xff
        );
      case 'webp':
        return (
          buf.length >= 12 &&
          buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
          buf.subarray(8, 12).toString('ascii') === 'WEBP'
        );
      case 'ole2':
        return (
          buf.length >= 8 &&
          buf[0] === 0xd0 &&
          buf[1] === 0xcf &&
          buf[2] === 0x11 &&
          buf[3] === 0xe0 &&
          buf[4] === 0xa1 &&
          buf[5] === 0xb1 &&
          buf[6] === 0x1a &&
          buf[7] === 0xe1
        );
      case 'zip':
        return (
          buf.length >= 4 &&
          buf[0] === 0x50 &&
          buf[1] === 0x4b &&
          ((buf[2] === 0x03 && buf[3] === 0x04) ||
            (buf[2] === 0x05 && buf[3] === 0x06))
        );
      case 'mp4':
        return (
          buf.length >= 8 && buf.subarray(4, 8).toString('ascii') === 'ftyp'
        );
      case 'webm':
        return (
          buf.length >= 4 &&
          buf[0] === 0x1a &&
          buf[1] === 0x45 &&
          buf[2] === 0xdf &&
          buf[3] === 0xa3
        );
    }
  }
}
