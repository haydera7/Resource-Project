"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthModule = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const passport_1 = require("@nestjs/passport");
const typeorm_1 = require("@nestjs/typeorm");
const department_entity_1 = require("../academic/entities/department.entity");
const faculty_entity_1 = require("../academic/entities/faculty.entity");
const user_entity_1 = require("../users/entities/user.entity");
const auth_controller_1 = require("./auth.controller");
const auth_service_1 = require("./auth.service");
const password_reset_code_entity_1 = require("./entities/password-reset-code.entity");
const refresh_token_entity_1 = require("./entities/refresh-token.entity");
const mail_service_interface_1 = require("./interfaces/mail-service.interface");
const smtp_mail_service_1 = require("./services/smtp-mail.service");
const jwt_strategy_1 = require("./strategies/jwt.strategy");
let AuthModule = class AuthModule {
};
exports.AuthModule = AuthModule;
exports.AuthModule = AuthModule = __decorate([
    (0, common_1.Module)({
        imports: [
            passport_1.PassportModule.register({ defaultStrategy: 'jwt' }),
            jwt_1.JwtModule.register({}),
            typeorm_1.TypeOrmModule.forFeature([
                user_entity_1.User,
                refresh_token_entity_1.RefreshToken,
                password_reset_code_entity_1.PasswordResetCode,
                faculty_entity_1.Faculty,
                department_entity_1.Department,
            ]),
        ],
        controllers: [auth_controller_1.AuthController],
        providers: [
            auth_service_1.AuthService,
            jwt_strategy_1.JwtStrategy,
            {
                provide: mail_service_interface_1.MAIL_SERVICE,
                useClass: smtp_mail_service_1.SmtpMailService,
            },
        ],
        exports: [auth_service_1.AuthService, typeorm_1.TypeOrmModule],
    })
], AuthModule);
//# sourceMappingURL=auth.module.js.map