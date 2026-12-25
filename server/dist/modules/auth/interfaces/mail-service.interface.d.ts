export declare const MAIL_SERVICE: unique symbol;
export interface SendPasswordResetEmailParams {
    to: string;
    fullName: string;
    code: string;
    expiresInMinutes: number;
}
export interface MailService {
    sendPasswordResetCode(params: SendPasswordResetEmailParams): Promise<void>;
}
