import { ConfigService } from '@nestjs/config';
import { SignedGetUrlParams, SignedUrlResult, StorageService, UploadFromStreamParams } from '../interfaces/storage-service.interface';
export declare class S3StorageService implements StorageService {
    private readonly configService;
    private readonly client;
    private readonly bucket;
    private readonly defaultSignedUrlSeconds;
    constructor(configService: ConfigService);
    uploadFromStream(params: UploadFromStreamParams): Promise<void>;
    downloadToFile(key: string, destinationPath: string): Promise<void>;
    delete(key: string): Promise<void>;
    createSignedGetUrl(params: SignedGetUrlParams): Promise<SignedUrlResult>;
    exists(key: string): Promise<boolean>;
}
