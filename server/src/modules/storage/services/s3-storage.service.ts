import { createWriteStream } from 'node:fs';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  SignedGetUrlParams,
  SignedUrlResult,
  StorageService,
  UploadFromStreamParams,
} from '../interfaces/storage-service.interface';

@Injectable()
export class S3StorageService implements StorageService {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly defaultSignedUrlSeconds: number;

  constructor(private readonly configService: ConfigService) {
    this.bucket = this.configService.getOrThrow<string>('storage.bucket');
    this.defaultSignedUrlSeconds =
      this.configService.get<number>('storage.signedUrlExpiresIn') ?? 300;

    this.client = new S3Client({
      endpoint: this.configService.getOrThrow<string>('storage.endpoint'),
      region: this.configService.getOrThrow<string>('storage.region'),
      credentials: {
        accessKeyId: this.configService.getOrThrow<string>('storage.accessKey'),
        secretAccessKey:
          this.configService.getOrThrow<string>('storage.secretKey'),
      },
      forcePathStyle:
        this.configService.get<boolean>('storage.forcePathStyle') ?? true,
    });
  }

  async uploadFromStream(params: UploadFromStreamParams): Promise<void> {
    const upload = new Upload({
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

  async downloadToFile(key: string, destinationPath: string): Promise<void> {
    const res = await this.client.send(
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      }),
    );

    if (!res.Body) {
      throw new Error(`Empty response body for storage key ${key}`);
    }

    const bodyStream = res.Body as Readable;
    await pipeline(bodyStream, createWriteStream(destinationPath));
  }

  async delete(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      }),
    );
  }

  async createSignedGetUrl(
    params: SignedGetUrlParams,
  ): Promise<SignedUrlResult> {
    const expiresInSeconds =
      params.expiresInSeconds ?? this.defaultSignedUrlSeconds;

    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: params.key,
      ResponseContentType: params.contentType,
      ResponseContentDisposition: params.contentDisposition ?? 'inline',
    });

    const url = await getSignedUrl(this.client, command, {
      expiresIn: expiresInSeconds,
    });

    return {
      url,
      expiresAt: new Date(Date.now() + expiresInSeconds * 1000),
    };
  }

  async exists(key: string): Promise<boolean> {
    try {
      await this.client.send(
        new HeadObjectCommand({
          Bucket: this.bucket,
          Key: key,
        }),
      );
      return true;
    } catch {
      return false;
    }
  }
}
