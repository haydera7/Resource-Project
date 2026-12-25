import { existsSync, readFileSync } from 'node:fs';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  App,
  Credential,
  ServiceAccount,
  cert,
  getApps,
  initializeApp,
} from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';
import {
  PushMessage,
  PushProvider,
  PushSendResult,
} from './push-provider.interface';

const INVALID_TOKEN_CODES = new Set([
  'messaging/registration-token-not-registered',
  'messaging/invalid-registration-token',
]);

@Injectable()
export class FirebasePushProvider implements PushProvider {
  private readonly logger = new Logger(FirebasePushProvider.name);
  private readonly app: App;

  constructor(configService: ConfigService) {
    const credential = FirebasePushProvider.loadCredential(configService);
    const existing = getApps().find((a) => a.name === 'srms-fcm');
    this.app = existing ?? initializeApp({ credential }, 'srms-fcm');
    this.logger.log('Initialized FirebasePushProvider');
  }

  static hasCredentials(configService: ConfigService): boolean {
    const path = configService.get<string>('fcm.serviceAccountPath', '').trim();
    const base64 = configService
      .get<string>('fcm.serviceAccountBase64', '')
      .trim();
    const projectId = configService.get<string>('fcm.projectId', '').trim();
    const clientEmail = configService.get<string>('fcm.clientEmail', '').trim();
    const privateKey = configService.get<string>('fcm.privateKey', '').trim();

    return Boolean(path || base64 || (projectId && clientEmail && privateKey));
  }

  private static loadCredential(configService: ConfigService): Credential {
    const path = configService.get<string>('fcm.serviceAccountPath', '').trim();
    if (path) {
      if (!existsSync(path)) {
        throw new Error(`FCM service account file not found at: ${path}`);
      }
      const json = JSON.parse(readFileSync(path, 'utf8')) as ServiceAccount;
      return cert(json);
    }

    const base64 = configService
      .get<string>('fcm.serviceAccountBase64', '')
      .trim();
    if (base64) {
      const json = JSON.parse(
        Buffer.from(base64, 'base64').toString('utf8'),
      ) as ServiceAccount;
      return cert(json);
    }

    return cert({
      projectId: configService.get<string>('fcm.projectId', ''),
      clientEmail: configService.get<string>('fcm.clientEmail', ''),
      privateKey: configService.get<string>('fcm.privateKey', ''),
    });
  }

  async sendMulticast(message: PushMessage): Promise<PushSendResult> {
    if (message.tokens.length === 0) {
      return { successCount: 0, failedCount: 0, invalidTokens: [] };
    }

    const response = await getMessaging(this.app).sendEachForMulticast({
      tokens: message.tokens,
      notification: {
        title: message.title,
        body: message.body,
      },
      data: message.data,
      android: {
        priority: 'high',
      },
    });

    const invalidTokens: string[] = [];
    const errors: string[] = [];

    response.responses.forEach((res, idx) => {
      if (!res.success && res.error) {
        const code = res.error.code;
        if (INVALID_TOKEN_CODES.has(code)) {
          invalidTokens.push(message.tokens[idx]);
        } else {
          errors.push(`${code}: ${res.error.message}`);
        }
      }
    });

    return {
      successCount: response.successCount,
      failedCount: response.failureCount,
      invalidTokens,
      errorMessage: errors.length > 0 ? errors.join('; ') : undefined,
    };
  }
}
