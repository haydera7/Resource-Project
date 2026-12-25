import { ConfigService } from '@nestjs/config';
import { PushMessage, PushProvider, PushSendResult } from './push-provider.interface';
export declare class NoopPushProvider implements PushProvider {
    private readonly logger;
    private readonly isTest;
    constructor(configService: ConfigService);
    sendMulticast(message: PushMessage): Promise<PushSendResult>;
}
