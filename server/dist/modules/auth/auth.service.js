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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const node_crypto_1 = require("node:crypto");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const event_emitter_1 = require("@nestjs/event-emitter");
const jwt_1 = require("@nestjs/jwt");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const roles_enum_1 = require("../../common/constants/roles.enum");
const user_status_enum_1 = require("../../common/constants/user-status.enum");
const password_helper_1 = require("../../common/helpers/password.helper");
const department_entity_1 = require("../academic/entities/department.entity");
const faculty_entity_1 = require("../academic/entities/faculty.entity");
const user_entity_1 = require("../users/entities/user.entity");
const password_reset_code_entity_1 = require("./entities/password-reset-code.entity");
const refresh_token_entity_1 = require("./entities/refresh-token.entity");
const student_registered_event_1 = require("./events/student-registered.event");
const mail_service_interface_1 = require("./interfaces/mail-service.interface");
const RESET_CODE_TTL_MINUTES = 10;
const MAX_RESET_ATTEMPTS = 5;
let AuthService = class AuthService {
    usersRepository;
    refreshTokensRepository;
    resetCodesRepository;
    facultiesRepository;
    departmentsRepository;
    jwtService;
    configService;
    eventEmitter;
    mailService;
    constructor(usersRepository, refreshTokensRepository, resetCodesRepository, facultiesRepository, departmentsRepository, jwtService, configService, eventEmitter, mailService) {
        this.usersRepository = usersRepository;
        this.refreshTokensRepository = refreshTokensRepository;
        this.resetCodesRepository = resetCodesRepository;
        this.facultiesRepository = facultiesRepository;
        this.departmentsRepository = departmentsRepository;
        this.jwtService = jwtService;
        this.configService = configService;
        this.eventEmitter = eventEmitter;
        this.mailService = mailService;
    }
    toSafeUser(user) {
        return {
            id: user.id,
            fullName: user.fullName,
            email: user.email,
            phone: user.phone,
            role: user.role,
            status: user.status,
            facultyId: user.facultyId,
            departmentId: user.departmentId,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        };
    }
    async register(dto) {
        const email = dto.email.trim().toLowerCase();
        const existing = await this.usersRepository.findOne({
            where: { email },
            withDeleted: true,
        });
        if (existing) {
            throw new common_1.ConflictException('Email is already registered');
        }
        const facultyExists = await this.facultiesRepository.exists({
            where: { id: dto.facultyId },
        });
        if (!facultyExists) {
            throw new common_1.BadRequestException('Selected faculty does not exist');
        }
        const department = await this.departmentsRepository.findOne({
            where: { id: dto.departmentId },
        });
        if (!department || department.facultyId !== dto.facultyId) {
            throw new common_1.BadRequestException('Selected department does not belong to the selected faculty');
        }
        const passwordHash = await (0, password_helper_1.hashSecret)(dto.password);
        const user = this.usersRepository.create({
            fullName: dto.fullName.trim(),
            email,
            phone: dto.phone?.trim() ?? null,
            passwordHash,
            role: roles_enum_1.Role.STUDENT,
            status: user_status_enum_1.UserStatus.ACTIVE,
            facultyId: dto.facultyId,
            departmentId: dto.departmentId,
        });
        const savedUser = await this.usersRepository.save(user);
        this.eventEmitter.emit(student_registered_event_1.STUDENT_REGISTERED_EVENT, new student_registered_event_1.StudentRegisteredEvent(savedUser.id, dto.facultyId, dto.departmentId));
        return this.issueTokenPair(savedUser, dto.deviceInfo ?? null);
    }
    async login(dto) {
        const email = dto.email.trim().toLowerCase();
        const user = await this.usersRepository.findOne({ where: { email } });
        if (!user || user.deletedAt !== null) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        const passwordMatches = await (0, password_helper_1.verifySecret)(user.passwordHash, dto.password);
        if (!passwordMatches) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        if (user.status !== user_status_enum_1.UserStatus.ACTIVE) {
            throw new common_1.UnauthorizedException('Account is disabled');
        }
        return this.issueTokenPair(user, dto.deviceInfo ?? null);
    }
    async refresh(dto) {
        const payload = await this.verifyRefreshJwt(dto.refreshToken);
        const record = await this.refreshTokensRepository.findOne({
            where: { id: payload.jti },
        });
        if (!record) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        if (record.revokedAt !== null) {
            await this.revokeAllUserTokens(record.userId);
            throw new common_1.UnauthorizedException('Refresh token reuse detected. All sessions have been revoked.');
        }
        if (record.expiresAt <= new Date()) {
            throw new common_1.UnauthorizedException('Refresh token has expired');
        }
        const tokenMatches = await (0, password_helper_1.verifySecret)(record.tokenHash, dto.refreshToken);
        if (!tokenMatches) {
            await this.revokeAllUserTokens(record.userId);
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        const user = await this.usersRepository.findOne({
            where: { id: record.userId },
        });
        if (!user || user.deletedAt !== null || user.status !== user_status_enum_1.UserStatus.ACTIVE) {
            await this.revokeAllUserTokens(record.userId);
            throw new common_1.UnauthorizedException('Account is disabled or unavailable');
        }
        const nextTokens = await this.issueTokenPair(user, dto.deviceInfo ?? record.deviceInfo, record.familyId, record);
        return nextTokens;
    }
    async logout(userId, dto) {
        const payload = await this.verifyRefreshJwt(dto.refreshToken);
        if (payload.sub !== userId) {
            throw new common_1.UnauthorizedException('Token does not belong to current user');
        }
        const record = await this.refreshTokensRepository.findOne({
            where: { id: payload.jti, userId },
        });
        if (record && record.revokedAt === null) {
            record.revokedAt = new Date();
            await this.refreshTokensRepository.save(record);
        }
        return { message: 'Logged out successfully' };
    }
    async logoutAll(userId) {
        await this.revokeAllUserTokens(userId);
        return { message: 'Logged out from all devices successfully' };
    }
    async forgotPassword(dto) {
        const genericResponse = {
            message: 'If an account with that email exists, a password reset code has been sent.',
        };
        const email = dto.email.trim().toLowerCase();
        const user = await this.usersRepository.findOne({ where: { email } });
        if (!user || user.deletedAt !== null || user.status !== user_status_enum_1.UserStatus.ACTIVE) {
            return genericResponse;
        }
        await this.resetCodesRepository.update({ userId: user.id, usedAt: (0, typeorm_2.IsNull)() }, { usedAt: new Date() });
        const code = (0, node_crypto_1.randomInt)(100000, 1000000).toString();
        const codeHash = await (0, password_helper_1.hashSecret)(code);
        const expiresAt = new Date(Date.now() + RESET_CODE_TTL_MINUTES * 60 * 1000);
        await this.resetCodesRepository.save(this.resetCodesRepository.create({
            userId: user.id,
            codeHash,
            expiresAt,
            attempts: 0,
        }));
        await this.mailService.sendPasswordResetCode({
            to: user.email,
            fullName: user.fullName,
            code,
            expiresInMinutes: RESET_CODE_TTL_MINUTES,
        });
        return genericResponse;
    }
    async resetPassword(dto) {
        const email = dto.email.trim().toLowerCase();
        const user = await this.usersRepository.findOne({ where: { email } });
        if (!user || user.deletedAt !== null || user.status !== user_status_enum_1.UserStatus.ACTIVE) {
            throw new common_1.BadRequestException('Invalid or expired reset code');
        }
        const record = await this.resetCodesRepository.findOne({
            where: { userId: user.id, usedAt: (0, typeorm_2.IsNull)() },
            order: { createdAt: 'DESC' },
        });
        if (!record || record.expiresAt <= new Date()) {
            throw new common_1.BadRequestException('Invalid or expired reset code');
        }
        if (record.attempts >= MAX_RESET_ATTEMPTS) {
            throw new common_1.BadRequestException('Maximum reset attempts exceeded. Please request a new code.');
        }
        const isValid = await (0, password_helper_1.verifySecret)(record.codeHash, dto.code);
        if (!isValid) {
            record.attempts += 1;
            await this.resetCodesRepository.save(record);
            throw new common_1.BadRequestException('Invalid or expired reset code');
        }
        record.usedAt = new Date();
        await this.resetCodesRepository.save(record);
        user.passwordHash = await (0, password_helper_1.hashSecret)(dto.newPassword);
        await this.usersRepository.save(user);
        await this.revokeAllUserTokens(user.id);
        return { message: 'Password has been reset successfully' };
    }
    async changePassword(userId, dto) {
        const user = await this.usersRepository.findOne({ where: { id: userId } });
        if (!user || user.deletedAt !== null) {
            throw new common_1.NotFoundException('User not found');
        }
        const matches = await (0, password_helper_1.verifySecret)(user.passwordHash, dto.currentPassword);
        if (!matches) {
            throw new common_1.UnauthorizedException('Current password is incorrect');
        }
        user.passwordHash = await (0, password_helper_1.hashSecret)(dto.newPassword);
        await this.usersRepository.save(user);
        await this.revokeAllUserTokens(user.id);
        return { message: 'Password changed successfully' };
    }
    async getProfile(userId) {
        const user = await this.usersRepository.findOne({ where: { id: userId } });
        if (!user || user.deletedAt !== null) {
            throw new common_1.NotFoundException('User not found');
        }
        return this.toSafeUser(user);
    }
    async updateProfile(userId, dto) {
        const user = await this.usersRepository.findOne({ where: { id: userId } });
        if (!user || user.deletedAt !== null) {
            throw new common_1.NotFoundException('User not found');
        }
        if (dto.fullName !== undefined) {
            user.fullName = dto.fullName.trim();
        }
        if (dto.phone !== undefined) {
            user.phone = dto.phone === null ? null : dto.phone.trim();
        }
        const updated = await this.usersRepository.save(user);
        return this.toSafeUser(updated);
    }
    async revokeAllUserTokens(userId) {
        await this.refreshTokensRepository.update({ userId, revokedAt: (0, typeorm_2.IsNull)() }, { revokedAt: new Date() });
    }
    async issueTokenPair(user, deviceInfo, existingFamilyId, previousToken) {
        const accessSecret = this.configService.getOrThrow('jwt.accessSecret');
        const accessExpiresIn = this.configService.getOrThrow('jwt.accessExpiresIn');
        const refreshSecret = this.configService.getOrThrow('jwt.refreshSecret');
        const refreshExpiresIn = this.configService.getOrThrow('jwt.refreshExpiresIn');
        const tokenId = (0, node_crypto_1.randomUUID)();
        const familyId = existingFamilyId ?? (0, node_crypto_1.randomUUID)();
        const accessPayload = {
            sub: user.id,
            role: user.role,
            type: 'access',
        };
        const refreshPayload = {
            sub: user.id,
            jti: tokenId,
            familyId,
            type: 'refresh',
        };
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(accessPayload, {
                secret: accessSecret,
                expiresIn: accessExpiresIn,
            }),
            this.jwtService.signAsync(refreshPayload, {
                secret: refreshSecret,
                expiresIn: refreshExpiresIn,
            }),
        ]);
        const tokenHash = await (0, password_helper_1.hashSecret)(refreshToken);
        const expiresAt = this.computeExpiryDate(refreshExpiresIn);
        const newRecord = this.refreshTokensRepository.create({
            id: tokenId,
            userId: user.id,
            tokenHash,
            familyId,
            deviceInfo,
            expiresAt,
        });
        await this.refreshTokensRepository.save(newRecord);
        if (previousToken) {
            previousToken.revokedAt = new Date();
            previousToken.replacedByTokenId = newRecord.id;
            await this.refreshTokensRepository.save(previousToken);
        }
        return {
            accessToken,
            refreshToken,
            user: this.toSafeUser(user),
        };
    }
    async verifyRefreshJwt(token) {
        try {
            const refreshSecret = this.configService.getOrThrow('jwt.refreshSecret');
            const payload = await this.jwtService.verifyAsync(token, { secret: refreshSecret });
            if (payload.type !== 'refresh' || !payload.jti || !payload.sub) {
                throw new common_1.UnauthorizedException('Invalid refresh token');
            }
            return payload;
        }
        catch {
            throw new common_1.UnauthorizedException('Invalid or expired refresh token');
        }
    }
    computeExpiryDate(duration) {
        const match = /^(\d+)([smhd])$/.exec(duration.trim());
        if (!match) {
            return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        }
        const value = Number.parseInt(match[1], 10);
        const unit = match[2];
        const multipliers = {
            s: 1000,
            m: 60 * 1000,
            h: 60 * 60 * 1000,
            d: 24 * 60 * 60 * 1000,
        };
        return new Date(Date.now() + value * (multipliers[unit] ?? 1000));
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(refresh_token_entity_1.RefreshToken)),
    __param(2, (0, typeorm_1.InjectRepository)(password_reset_code_entity_1.PasswordResetCode)),
    __param(3, (0, typeorm_1.InjectRepository)(faculty_entity_1.Faculty)),
    __param(4, (0, typeorm_1.InjectRepository)(department_entity_1.Department)),
    __param(8, (0, common_1.Inject)(mail_service_interface_1.MAIL_SERVICE)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        jwt_1.JwtService,
        config_1.ConfigService,
        event_emitter_1.EventEmitter2, Object])
], AuthService);
//# sourceMappingURL=auth.service.js.map