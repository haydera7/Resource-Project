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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var SmtpMailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SmtpMailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const nodemailer_1 = __importDefault(require("nodemailer"));
let SmtpMailService = SmtpMailService_1 = class SmtpMailService {
    configService;
    logger = new common_1.Logger(SmtpMailService_1.name);
    transporter;
    from;
    isDev;
    constructor(configService) {
        this.configService = configService;
        const host = this.configService.get('mail.host') ?? '';
        const port = this.configService.get('mail.port') ?? 587;
        const secure = this.configService.get('mail.secure') ?? false;
        const user = this.configService.get('mail.user') ?? '';
        const pass = this.configService.get('mail.pass') ?? '';
        this.from =
            this.configService.get('mail.from') ??
                'SRMS <noreply@srms.ju.edu.et>';
        this.isDev =
            this.configService.get('app.nodeEnv') === 'development';
        this.transporter = host
            ? nodemailer_1.default.createTransport({
                host,
                port,
                secure,
                auth: user ? { user, pass } : undefined,
            })
            : null;
    }
    async sendPasswordResetCode(params) {
        if (this.isDev) {
            this.logger.debug(`[DEV ONLY] Password reset code for ${params.to}: ${params.code} (expires in ${params.expiresInMinutes}m)`);
        }
        if (!this.transporter) {
            if (!this.isDev) {
                this.logger.warn('SMTP_HOST is not configured; password reset email was not sent.');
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
};
exports.SmtpMailService = SmtpMailService;
exports.SmtpMailService = SmtpMailService = SmtpMailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], SmtpMailService);
//# sourceMappingURL=smtp-mail.service.js.map