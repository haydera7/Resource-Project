import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Department } from '../academic/entities/department.entity';
import { Faculty } from '../academic/entities/faculty.entity';
import { User } from '../users/entities/user.entity';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PasswordResetCode } from './entities/password-reset-code.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import { MAIL_SERVICE } from './interfaces/mail-service.interface';
import { SmtpMailService } from './services/smtp-mail.service';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({}),
    TypeOrmModule.forFeature([
      User,
      RefreshToken,
      PasswordResetCode,
      Faculty,
      Department,
    ]),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy,
    {
      provide: MAIL_SERVICE,
      useClass: SmtpMailService,
    },
  ],
  exports: [AuthService, TypeOrmModule],
})
export class AuthModule {}
