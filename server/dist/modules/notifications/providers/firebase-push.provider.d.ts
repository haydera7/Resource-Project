import { ConfigService } from '@nestjs/config';
import { PushMessage, PushProvider, PushSendResult } from './push-provider.interface';
export declare class FirebasePushProvider implements PushProvider {
    private readonly logger;
    private readonly app;
    constructor(configService: ConfigService);
    static hasCredentials(configService: ConfigService): boolean;
    private static loadCredential;
    sendMulticast(message: PushMessage): Promise<PushSendResult>;
}
