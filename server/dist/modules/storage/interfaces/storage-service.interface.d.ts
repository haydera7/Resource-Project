import { Readable } from 'node:stream';
export declare const STORAGE_SERVICE: unique symbol;
export interface UploadFromStreamParams {
    key: string;
    stream: Readable;
    contentType: string;
    contentLength?: number;
}
export interface SignedGetUrlParams {
    key: string;
    expiresInSeconds?: number;
    contentType?: string;
    contentDisposition?: string;
}
export interface SignedUrlResult {
    url: string;
    expiresAt: Date;
}
export interface StorageService {
    uploadFromStream(params: UploadFromStreamParams): Promise<void>;
    downloadToFile(key: string, destinationPath: string): Promise<void>;
    delete(key: string): Promise<void>;
    createSignedGetUrl(params: SignedGetUrlParams): Promise<SignedUrlResult>;
    exists(key: string): Promise<boolean>;
}
