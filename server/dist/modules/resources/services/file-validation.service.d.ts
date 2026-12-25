import { ConfigService } from '@nestjs/config';
import { FileKind } from '../enums/resource.enums';
type MagicFamily = 'pdf' | 'ole2' | 'zip' | 'jpg' | 'png' | 'webp' | 'mp4' | 'webm';
type SizeLimitKey = 'maxDocBytes' | 'maxImageBytes' | 'maxVideoBytes';
export interface AllowedFileTypeSpec {
    extension: string;
    mimeTypes: string[];
    fileKind: FileKind;
    magicFamily: MagicFamily;
    sizeLimitKey: SizeLimitKey;
    requiresConversion: boolean;
}
export declare const ALLOWED_FILE_TYPES: Record<string, AllowedFileTypeSpec>;
export interface ValidatedFileInfo {
    spec: AllowedFileTypeSpec;
    sanitizedOriginalName: string;
    extension: string;
    mimeType: string;
    sizeBytes: number;
}
export declare class FileValidationService {
    private readonly configService;
    constructor(configService: ConfigService);
    sanitizeDisplayFilename(originalName: string): string;
    validateTempFile(file: Express.Multer.File, allowedKinds?: FileKind[]): Promise<ValidatedFileInfo>;
    private getMaxBytes;
    private readMagicBytes;
    private matchesMagicFamily;
}
export {};
