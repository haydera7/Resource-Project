import { ConfigService } from '@nestjs/config';
import { MailService, SendPasswordResetEmailParams } from '../interfaces/mail-service.interface';
export declare class SmtpMailService implements MailService {
    private readonly configService;
    private readonly logger;
    private readonly transporter;
    private readonly from;
    private readonly isDev;
    constructor(configService: ConfigService);
    sendPasswordResetCode(params: SendPasswordResetEmailParams): Promise<void>;
}
