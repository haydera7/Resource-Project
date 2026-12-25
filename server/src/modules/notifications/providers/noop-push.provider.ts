import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  PushMessage,
  PushProvider,
  PushSendResult,
} from './push-provider.interface';

@Injectable()
export class NoopPushProvider implements PushProvider {
  private readonly logger = new Logger(NoopPushProvider.name);
  private readonly isTest: boolean;

  constructor(configService: ConfigService) {
    this.isTest = configService.get<string>('app.nodeEnv') === 'test';
  }

  sendMulticast(message: PushMessage): Promise<PushSendResult> {
    if (!this.isTest) {
      this.logger.log(
        `[NOOP PUSH] tokens=${message.tokens.length} title="${message.title}" data=${JSON.stringify(message.data)}`,
      );
    }

    return Promise.resolve({
      successCount: message.tokens.length,
      failedCount: 0,
      invalidTokens: [],
    });
  }
}
