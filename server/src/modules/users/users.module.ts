import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Faculty } from '../academic/entities/faculty.entity';
import { RefreshToken } from '../auth/entities/refresh-token.entity';
import { AdminsController } from './admins.controller';
import { AdminsService } from './admins.service';
import { User } from './entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Faculty, RefreshToken])],
  controllers: [AdminsController],
  providers: [AdminsService],
  exports: [TypeOrmModule],
})
export class UsersModule {}
