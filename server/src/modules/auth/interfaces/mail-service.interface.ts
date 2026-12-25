export const MAIL_SERVICE = Symbol('MAIL_SERVICE');

export interface SendPasswordResetEmailParams {
  to: string;
  fullName: string;
  code: string;
  expiresInMinutes: number;
}

export interface MailService {
  sendPasswordResetCode(params: SendPasswordResetEmailParams): Promise<void>;
}
