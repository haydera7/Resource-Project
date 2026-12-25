import { ConfigService } from '@nestjs/config';
import { FileValidationService } from '../../resources/services/file-validation.service';
import { type StorageService } from '../../storage/interfaces/storage-service.interface';
export interface ProcessedReceiptResult {
    storageKey: string;
    mimeType: string;
    sizeBytes: number;
    sha256: string;
}
export declare class ReceiptProcessorService {
    private readonly configService;
    private readonly fileValidation;
    private readonly storageService;
    private readonly receiptMaxBytes;
    constructor(configService: ConfigService, fileValidation: FileValidationService, storageService: StorageService);
    processAndStore(file: Express.Multer.File): Promise<ProcessedReceiptResult>;
    private computeSha256;
}
