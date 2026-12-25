import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, IsNull, Repository } from 'typeorm';
import { Role } from '../../common/constants/roles.enum';
import { UserStatus } from '../../common/constants/user-status.enum';
import { createPaginatedResponse } from '../../common/helpers/pagination.helper';
import { hashSecret } from '../../common/helpers/password.helper';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { Faculty } from '../academic/entities/faculty.entity';
import { RefreshToken } from '../auth/entities/refresh-token.entity';
import { SafeUserResponse } from '../auth/auth.service';
import {
  CreateAdminDto,
  ListAdminsQueryDto,
  ResetAdminPasswordDto,
  UpdateAdminDto,
} from './dto/admins.dto';
import { User } from './entities/user.entity';

@Injectable()
export class AdminsService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Faculty)
    private readonly facultiesRepository: Repository<Faculty>,
    @InjectRepository(RefreshToken)
    private readonly refreshTokensRepository: Repository<RefreshToken>,
  ) {}

  private toSafeAdmin(user: User): SafeUserResponse {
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

  async create(dto: CreateAdminDto): Promise<SafeUserResponse> {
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
      throw new BadRequestException('Assigned faculty does not exist');
    }

    const passwordHash = await hashSecret(dto.password);

    const admin = this.usersRepository.create({
      fullName: dto.fullName.trim(),
      email,
      phone: dto.phone?.trim() ?? null,
      passwordHash,
      role: Role.ADMIN,
      status: UserStatus.ACTIVE,
      facultyId: dto.facultyId,
      departmentId: null,
    });

    const saved = await this.usersRepository.save(admin);
    return this.toSafeAdmin(saved);
  }

  async findAll(
    query: ListAdminsQueryDto,
  ): Promise<PaginatedResponse<SafeUserResponse>> {
    const qb = this.usersRepository
      .createQueryBuilder('user')
      .where('user.role = :role', { role: Role.ADMIN })
      .andWhere('user.deletedAt IS NULL');

    const term = query.search?.trim();
    if (term) {
      qb.andWhere(
        new Brackets((sub) => {
          sub
            .where('user.fullName ILIKE :term', { term: `%${term}%` })
            .orWhere('user.email ILIKE :term', { term: `%${term}%` });
        }),
      );
    }

    qb.orderBy('user.createdAt', 'DESC').skip(query.skip).take(query.limit);

    const [items, total] = await qb.getManyAndCount();
    return createPaginatedResponse(
      items.map((item) => this.toSafeAdmin(item)),
      total,
      query,
    );
  }

  async findOne(id: string): Promise<SafeUserResponse> {
    const admin = await this.findAdminOrFail(id);
    return this.toSafeAdmin(admin);
  }

  async update(id: string, dto: UpdateAdminDto): Promise<SafeUserResponse> {
    const admin = await this.findAdminOrFail(id);

    if (dto.facultyId !== undefined) {
      const facultyExists = await this.facultiesRepository.exists({
        where: { id: dto.facultyId },
      });
      if (!facultyExists) {
        throw new BadRequestException('Assigned faculty does not exist');
      }
      admin.facultyId = dto.facultyId;
    }

    if (dto.fullName !== undefined) {
      admin.fullName = dto.fullName.trim();
    }

    let shouldRevokeTokens = false;
    if (dto.status !== undefined) {
      admin.status = dto.status;
      if (dto.status === UserStatus.DISABLED) {
        shouldRevokeTokens = true;
      }
    }

    const updated = await this.usersRepository.save(admin);

    if (shouldRevokeTokens) {
      await this.revokeAdminTokens(admin.id);
    }

    return this.toSafeAdmin(updated);
  }

  async resetPassword(
    id: string,
    dto: ResetAdminPasswordDto,
  ): Promise<{ message: string }> {
    const admin = await this.findAdminOrFail(id);
    admin.passwordHash = await hashSecret(dto.newPassword);
    await this.usersRepository.save(admin);
    await this.revokeAdminTokens(admin.id);
    return { message: 'Admin password reset successfully' };
  }

  async remove(id: string): Promise<{ message: string }> {
    const admin = await this.findAdminOrFail(id);
    await this.revokeAdminTokens(admin.id);
    await this.usersRepository.softRemove(admin);
    return { message: 'Admin account removed successfully' };
  }

  private async findAdminOrFail(id: string): Promise<User> {
    const admin = await this.usersRepository.findOne({
      where: { id, role: Role.ADMIN },
    });
    if (!admin || admin.deletedAt !== null) {
      throw new NotFoundException('Admin account not found');
    }
    return admin;
  }

  private async revokeAdminTokens(userId: string): Promise<void> {
    await this.refreshTokensRepository.update(
      { userId, revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
  }
}
