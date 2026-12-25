"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.S3StorageService = void 0;
const node_fs_1 = require("node:fs");
const promises_1 = require("node:stream/promises");
const client_s3_1 = require("@aws-sdk/client-s3");
const lib_storage_1 = require("@aws-sdk/lib-storage");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let S3StorageService = class S3StorageService {
    configService;
    client;
    bucket;
    defaultSignedUrlSeconds;
    constructor(configService) {
        this.configService = configService;
        this.bucket = this.configService.getOrThrow('storage.bucket');
        this.defaultSignedUrlSeconds =
            this.configService.get('storage.signedUrlExpiresIn') ?? 300;
        this.client = new client_s3_1.S3Client({
            endpoint: this.configService.getOrThrow('storage.endpoint'),
            region: this.configService.getOrThrow('storage.region'),
            credentials: {
                accessKeyId: this.configService.getOrThrow('storage.accessKey'),
                secretAccessKey: this.configService.getOrThrow('storage.secretKey'),
            },
            forcePathStyle: this.configService.get('storage.forcePathStyle') ?? true,
        });
    }
    async uploadFromStream(params) {
        const upload = new lib_storage_1.Upload({
            client: this.client,
            params: {
                Bucket: this.bucket,
                Key: params.key,
                Body: params.stream,
                ContentType: params.contentType,
                ContentLength: params.contentLength,
            },
        });
        await upload.done();
    }
    async downloadToFile(key, destinationPath) {
        const res = await this.client.send(new client_s3_1.GetObjectCommand({
            Bucket: this.bucket,
            Key: key,
        }));
        if (!res.Body) {
            throw new Error(`Empty response body for storage key ${key}`);
        }
        const bodyStream = res.Body;
        await (0, promises_1.pipeline)(bodyStream, (0, node_fs_1.createWriteStream)(destinationPath));
    }
    async delete(key) {
        await this.client.send(new client_s3_1.DeleteObjectCommand({
            Bucket: this.bucket,
            Key: key,
        }));
    }
    async createSignedGetUrl(params) {
        const expiresInSeconds = params.expiresInSeconds ?? this.defaultSignedUrlSeconds;
        const command = new client_s3_1.GetObjectCommand({
            Bucket: this.bucket,
            Key: params.key,
            ResponseContentType: params.contentType,
            ResponseContentDisposition: params.contentDisposition ?? 'inline',
        });
        const url = await (0, s3_request_presigner_1.getSignedUrl)(this.client, command, {
            expiresIn: expiresInSeconds,
        });
        return {
            url,
            expiresAt: new Date(Date.now() + expiresInSeconds * 1000),
        };
    }
    async exists(key) {
        try {
            await this.client.send(new client_s3_1.HeadObjectCommand({
                Bucket: this.bucket,
                Key: key,
            }));
            return true;
        }
        catch {
            return false;
        }
    }
};
exports.S3StorageService = S3StorageService;
exports.S3StorageService = S3StorageService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], S3StorageService);
//# sourceMappingURL=s3-storage.service.js.map