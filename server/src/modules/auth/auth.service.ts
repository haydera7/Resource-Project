import { randomInt, randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Role } from '../../common/constants/roles.enum';
import { UserStatus } from '../../common/constants/user-status.enum';
import { hashSecret, verifySecret } from '../../common/helpers/password.helper';
import { Department } from '../academic/entities/department.entity';
import { Faculty } from '../academic/entities/faculty.entity';
import { User } from '../users/entities/user.entity';
import {
  ChangePasswordDto,
  ForgotPasswordDto,
  LoginDto,
  RefreshTokenDto,
  RegisterStudentDto,
  ResetPasswordDto,
  UpdateProfileDto,
} from './dto/auth.dto';
import { PasswordResetCode } from './entities/password-reset-code.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import {
  STUDENT_REGISTERED_EVENT,
  StudentRegisteredEvent,
} from './events/student-registered.event';
import {
  MAIL_SERVICE,
  type MailService,
} from './interfaces/mail-service.interface';
import { AccessTokenPayload } from './strategies/jwt.strategy';

export interface SafeUserResponse {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: Role;
  status: UserStatus;
  facultyId: string | null;
  departmentId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthTokensResponse {
  accessToken: string;
  refreshToken: string;
  user: SafeUserResponse;
}

interface RefreshTokenPayload {
  sub: string;
  jti: string;
  familyId: string;
  type: 'refresh';
}

const RESET_CODE_TTL_MINUTES = 10;
const MAX_RESET_ATTEMPTS = 5;

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(RefreshToken)
    private readonly refreshTokensRepository: Repository<RefreshToken>,
    @InjectRepository(PasswordResetCode)
    private readonly resetCodesRepository: Repository<PasswordResetCode>,
    @InjectRepository(Faculty)
    private readonly facultiesRepository: Repository<Faculty>,
    @InjectRepository(Department)
    private readonly departmentsRepository: Repository<Department>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2,
    @Inject(MAIL_SERVICE)
    private readonly mailService: MailService,
  ) {}

  toSafeUser(user: User): SafeUserResponse {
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

  async register(dto: RegisterStudentDto): Promise<AuthTokensResponse> {
    const email = dto.email.trim().toLowerCase();

    const existing = await this.usersRepository.findOne({
      where: { email },
      withDeleted: true,
    });
    if (existing) {
      throw new ConflictException('Email is already registered');
    }

    const facultyExists = await this.facultiesRepository.exists({
      where: { id: dto.facultyId },
    });
    if (!facultyExists) {
      throw new BadRequestException('Selected faculty does not exist');
    }

    const department = await this.departmentsRepository.findOne({
      where: { id: dto.departmentId },
    });
    if (!department || department.facultyId !== dto.facultyId) {
      throw new BadRequestException(
        'Selected department does not belong to the selected faculty',
      );
    }

    const passwordHash = await hashSecret(dto.password);

    const user = this.usersRepository.create({
      fullName: dto.fullName.trim(),
      email,
      phone: dto.phone?.trim() ?? null,
      passwordHash,
      role: Role.STUDENT,
      status: UserStatus.ACTIVE,
      facultyId: dto.facultyId,
      departmentId: dto.departmentId,
    });

    const savedUser = await this.usersRepository.save(user);

    this.eventEmitter.emit(
      STUDENT_REGISTERED_EVENT,
      new StudentRegisteredEvent(savedUser.id, dto.facultyId, dto.departmentId),
    );

    return this.issueTokenPair(savedUser, dto.deviceInfo ?? null);
  }

  async login(dto: LoginDto): Promise<AuthTokensResponse> {
    const email = dto.email.trim().toLowerCase();
    const user = await this.usersRepository.findOne({ where: { email } });

    if (!user || user.deletedAt !== null) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordMatches = await verifySecret(user.passwordHash, dto.password);
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('Account is disabled');
    }

    return this.issueTokenPair(user, dto.deviceInfo ?? null);
  }

  async refresh(dto: RefreshTokenDto): Promise<AuthTokensResponse> {
    const payload = await this.verifyRefreshJwt(dto.refreshToken);

    const record = await this.refreshTokensRepository.findOne({
      where: { id: payload.jti },
    });

    if (!record) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Reuse detection: if a previously rotated/revoked token is presented,
    // revoke every active session for this user immediately.
    if (record.revokedAt !== null) {
      await this.revokeAllUserTokens(record.userId);
      throw new UnauthorizedException(
        'Refresh token reuse detected. All sessions have been revoked.',
      );
    }

    if (record.expiresAt <= new Date()) {
      throw new UnauthorizedException('Refresh token has expired');
    }

    const tokenMatches = await verifySecret(record.tokenHash, dto.refreshToken);
    if (!tokenMatches) {
      await this.revokeAllUserTokens(record.userId);
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.usersRepository.findOne({
      where: { id: record.userId },
    });

    if (!user || user.deletedAt !== null || user.status !== UserStatus.ACTIVE) {
      await this.revokeAllUserTokens(record.userId);
      throw new UnauthorizedException('Account is disabled or unavailable');
    }

    const nextTokens = await this.issueTokenPair(
      user,
      dto.deviceInfo ?? record.deviceInfo,
      record.familyId,
      record,
    );

    return nextTokens;
  }

  async logout(
    userId: string,
    dto: RefreshTokenDto,
  ): Promise<{ message: string }> {
    const payload = await this.verifyRefreshJwt(dto.refreshToken);

    if (payload.sub !== userId) {
      throw new UnauthorizedException('Token does not belong to current user');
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

  async logoutAll(userId: string): Promise<{ message: string }> {
    await this.revokeAllUserTokens(userId);
    return { message: 'Logged out from all devices successfully' };
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<{ message: string }> {
    const genericResponse = {
      message:
        'If an account with that email exists, a password reset code has been sent.',
    };

    const email = dto.email.trim().toLowerCase();
    const user = await this.usersRepository.findOne({ where: { email } });

    if (!user || user.deletedAt !== null || user.status !== UserStatus.ACTIVE) {
      return genericResponse;
    }

    // Invalidate any prior unused reset codes for this user.
    await this.resetCodesRepository.update(
      { userId: user.id, usedAt: IsNull() },
      { usedAt: new Date() },
    );

    const code = randomInt(100000, 1000000).toString();
    const codeHash = await hashSecret(code);
    const expiresAt = new Date(Date.now() + RESET_CODE_TTL_MINUTES * 60 * 1000);

    await this.resetCodesRepository.save(
      this.resetCodesRepository.create({
        userId: user.id,
        codeHash,
        expiresAt,
        attempts: 0,
      }),
    );

    await this.mailService.sendPasswordResetCode({
      to: user.email,
      fullName: user.fullName,
      code,
      expiresInMinutes: RESET_CODE_TTL_MINUTES,
    });

    return genericResponse;
  }

  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    const email = dto.email.trim().toLowerCase();
    const user = await this.usersRepository.findOne({ where: { email } });

    if (!user || user.deletedAt !== null || user.status !== UserStatus.ACTIVE) {
      throw new BadRequestException('Invalid or expired reset code');
    }

    const record = await this.resetCodesRepository.findOne({
      where: { userId: user.id, usedAt: IsNull() },
      order: { createdAt: 'DESC' },
    });

    if (!record || record.expiresAt <= new Date()) {
      throw new BadRequestException('Invalid or expired reset code');
    }

    if (record.attempts >= MAX_RESET_ATTEMPTS) {
      throw new BadRequestException(
        'Maximum reset attempts exceeded. Please request a new code.',
      );
    }

    const isValid = await verifySecret(record.codeHash, dto.code);
    if (!isValid) {
      record.attempts += 1;
      await this.resetCodesRepository.save(record);
      throw new BadRequestException('Invalid or expired reset code');
    }

    record.usedAt = new Date();
    await this.resetCodesRepository.save(record);

    user.passwordHash = await hashSecret(dto.newPassword);
    await this.usersRepository.save(user);
    await this.revokeAllUserTokens(user.id);

    return { message: 'Password has been reset successfully' };
  }

  async changePassword(
    userId: string,
    dto: ChangePasswordDto,
  ): Promise<{ message: string }> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user || user.deletedAt !== null) {
      throw new NotFoundException('User not found');
    }

    const matches = await verifySecret(user.passwordHash, dto.currentPassword);
    if (!matches) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    user.passwordHash = await hashSecret(dto.newPassword);
    await this.usersRepository.save(user);
    await this.revokeAllUserTokens(user.id);

    return { message: 'Password changed successfully' };
  }

  async getProfile(userId: string): Promise<SafeUserResponse> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user || user.deletedAt !== null) {
      throw new NotFoundException('User not found');
    }
    return this.toSafeUser(user);
  }

  async updateProfile(
    userId: string,
    dto: UpdateProfileDto,
  ): Promise<SafeUserResponse> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user || user.deletedAt !== null) {
      throw new NotFoundException('User not found');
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

  async revokeAllUserTokens(userId: string): Promise<void> {
    await this.refreshTokensRepository.update(
      { userId, revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
  }

  private async issueTokenPair(
    user: User,
    deviceInfo: string | null,
    existingFamilyId?: string,
    previousToken?: RefreshToken,
  ): Promise<AuthTokensResponse> {
    const accessSecret =
      this.configService.getOrThrow<string>('jwt.accessSecret');
    const accessExpiresIn = this.configService.getOrThrow<string>(
      'jwt.accessExpiresIn',
    );
    const refreshSecret =
      this.configService.getOrThrow<string>('jwt.refreshSecret');
    const refreshExpiresIn = this.configService.getOrThrow<string>(
      'jwt.refreshExpiresIn',
    );

    const tokenId = randomUUID();
    const familyId = existingFamilyId ?? randomUUID();

    const accessPayload: AccessTokenPayload = {
      sub: user.id,
      role: user.role,
      type: 'access',
    };

    const refreshPayload: RefreshTokenPayload = {
      sub: user.id,
      jti: tokenId,
      familyId,
      type: 'refresh',
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(accessPayload, {
        secret: accessSecret,
        expiresIn: accessExpiresIn as never,
      }),
      this.jwtService.signAsync(refreshPayload, {
        secret: refreshSecret,
        expiresIn: refreshExpiresIn as never,
      }),
    ]);

    const tokenHash = await hashSecret(refreshToken);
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

  private async verifyRefreshJwt(token: string): Promise<RefreshTokenPayload> {
    try {
      const refreshSecret =
        this.configService.getOrThrow<string>('jwt.refreshSecret');
      const payload = await this.jwtService.verifyAsync<RefreshTokenPayload>(
        token,
        { secret: refreshSecret },
      );
      if (payload.type !== 'refresh' || !payload.jti || !payload.sub) {
        throw new UnauthorizedException('Invalid refresh token');
      }
      return payload;
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  private computeExpiryDate(duration: string): Date {
    const match = /^(\d+)([smhd])$/.exec(duration.trim());
    if (!match) {
      return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    }

    const value = Number.parseInt(match[1], 10);
    const unit = match[2];
    const multipliers: Record<string, number> = {
      s: 1000,
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000,
    };
    return new Date(Date.now() + value * (multipliers[unit] ?? 1000));
  }
}
