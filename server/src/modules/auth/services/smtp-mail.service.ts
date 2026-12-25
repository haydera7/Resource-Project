import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { Transporter } from 'nodemailer';
import {
  MailService,
  SendPasswordResetEmailParams,
} from '../interfaces/mail-service.interface';

@Injectable()
export class SmtpMailService implements MailService {
  private readonly logger = new Logger(SmtpMailService.name);
  private readonly transporter: Transporter | null;
  private readonly from: string;
  private readonly isDev: boolean;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get<string>('mail.host') ?? '';
    const port = this.configService.get<number>('mail.port') ?? 587;
    const secure = this.configService.get<boolean>('mail.secure') ?? false;
    const user = this.configService.get<string>('mail.user') ?? '';
    const pass = this.configService.get<string>('mail.pass') ?? '';
    this.from =
      this.configService.get<string>('mail.from') ??
      'SRMS <noreply@srms.ju.edu.et>';
    this.isDev =
      this.configService.get<string>('app.nodeEnv') === 'development';

    this.transporter = host
      ? nodemailer.createTransport({
          host,
          port,
          secure,
          auth: user ? { user, pass } : undefined,
        })
      : null;
  }

  async sendPasswordResetCode(
    params: SendPasswordResetEmailParams,
  ): Promise<void> {
    if (this.isDev) {
      this.logger.debug(
        `[DEV ONLY] Password reset code for ${params.to}: ${params.code} (expires in ${params.expiresInMinutes}m)`,
      );
    }

    if (!this.transporter) {
      if (!this.isDev) {
        this.logger.warn(
          'SMTP_HOST is not configured; password reset email was not sent.',
        );
      }
      return;
    }

    await this.transporter.sendMail({
      from: this.from,
      to: params.to,
      subject: 'SRMS Password Reset Code',
      text: `Hello ${params.fullName},\n\nYour SRMS password reset code is: ${params.code}\nIt expires in ${params.expiresInMinutes} minutes.\n\nIf you did not request this, please ignore this email.`,
    });
  }
}
