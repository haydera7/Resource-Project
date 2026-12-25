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
exports.AdminsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const roles_enum_1 = require("../../common/constants/roles.enum");
const user_status_enum_1 = require("../../common/constants/user-status.enum");
const pagination_helper_1 = require("../../common/helpers/pagination.helper");
const password_helper_1 = require("../../common/helpers/password.helper");
const faculty_entity_1 = require("../academic/entities/faculty.entity");
const refresh_token_entity_1 = require("../auth/entities/refresh-token.entity");
const user_entity_1 = require("./entities/user.entity");
let AdminsService = class AdminsService {
    usersRepository;
    facultiesRepository;
    refreshTokensRepository;
    constructor(usersRepository, facultiesRepository, refreshTokensRepository) {
        this.usersRepository = usersRepository;
        this.facultiesRepository = facultiesRepository;
        this.refreshTokensRepository = refreshTokensRepository;
    }
    toSafeAdmin(user) {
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
    async create(dto) {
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
            throw new common_1.BadRequestException('Assigned faculty does not exist');
        }
        const passwordHash = await (0, password_helper_1.hashSecret)(dto.password);
        const admin = this.usersRepository.create({
            fullName: dto.fullName.trim(),
            email,
            phone: dto.phone?.trim() ?? null,
            passwordHash,
            role: roles_enum_1.Role.ADMIN,
            status: user_status_enum_1.UserStatus.ACTIVE,
            facultyId: dto.facultyId,
            departmentId: null,
        });
        const saved = await this.usersRepository.save(admin);
        return this.toSafeAdmin(saved);
    }
    async findAll(query) {
        const qb = this.usersRepository
            .createQueryBuilder('user')
            .where('user.role = :role', { role: roles_enum_1.Role.ADMIN })
            .andWhere('user.deletedAt IS NULL');
        const term = query.search?.trim();
        if (term) {
            qb.andWhere(new typeorm_2.Brackets((sub) => {
                sub
                    .where('user.fullName ILIKE :term', { term: `%${term}%` })
                    .orWhere('user.email ILIKE :term', { term: `%${term}%` });
            }));
        }
        qb.orderBy('user.createdAt', 'DESC').skip(query.skip).take(query.limit);
        const [items, total] = await qb.getManyAndCount();
        return (0, pagination_helper_1.createPaginatedResponse)(items.map((item) => this.toSafeAdmin(item)), total, query);
    }
    async findOne(id) {
        const admin = await this.findAdminOrFail(id);
        return this.toSafeAdmin(admin);
    }
    async update(id, dto) {
        const admin = await this.findAdminOrFail(id);
        if (dto.facultyId !== undefined) {
            const facultyExists = await this.facultiesRepository.exists({
                where: { id: dto.facultyId },
            });
            if (!facultyExists) {
                throw new common_1.BadRequestException('Assigned faculty does not exist');
            }
            admin.facultyId = dto.facultyId;
        }
        if (dto.fullName !== undefined) {
            admin.fullName = dto.fullName.trim();
        }
        let shouldRevokeTokens = false;
        if (dto.status !== undefined) {
            admin.status = dto.status;
            if (dto.status === user_status_enum_1.UserStatus.DISABLED) {
                shouldRevokeTokens = true;
            }
        }
        const updated = await this.usersRepository.save(admin);
        if (shouldRevokeTokens) {
            await this.revokeAdminTokens(admin.id);
        }
        return this.toSafeAdmin(updated);
    }
    async resetPassword(id, dto) {
        const admin = await this.findAdminOrFail(id);
        admin.passwordHash = await (0, password_helper_1.hashSecret)(dto.newPassword);
        await this.usersRepository.save(admin);
        await this.revokeAdminTokens(admin.id);
        return { message: 'Admin password reset successfully' };
    }
    async remove(id) {
        const admin = await this.findAdminOrFail(id);
        await this.revokeAdminTokens(admin.id);
        await this.usersRepository.softRemove(admin);
        return { message: 'Admin account removed successfully' };
    }
    async findAdminOrFail(id) {
        const admin = await this.usersRepository.findOne({
            where: { id, role: roles_enum_1.Role.ADMIN },
        });
        if (!admin || admin.deletedAt !== null) {
            throw new common_1.NotFoundException('Admin account not found');
        }
        return admin;
    }
    async revokeAdminTokens(userId) {
        await this.refreshTokensRepository.update({ userId, revokedAt: (0, typeorm_2.IsNull)() }, { revokedAt: new Date() });
    }
};
exports.AdminsService = AdminsService;
exports.AdminsService = AdminsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(faculty_entity_1.Faculty)),
    __param(2, (0, typeorm_1.InjectRepository)(refresh_token_entity_1.RefreshToken)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AdminsService);
//# sourceMappingURL=admins.service.js.map