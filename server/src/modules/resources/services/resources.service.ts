import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { rm } from 'node:fs/promises';
import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../../../common/constants/roles.enum';
import { createPaginatedResponse } from '../../../common/helpers/pagination.helper';
import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { PaginatedResponse } from '../../../common/interfaces/paginated-response.interface';
import { AcademicScopeService } from '../../academic/services/academic-scope.service';
import {
  STORAGE_SERVICE,
  type StorageService,
} from '../../storage/interfaces/storage-service.interface';
import {
  AdminResourceResponse,
  CreateResourceDto,
  ListAdminResourcesQueryDto,
  ListStudentResourcesQueryDto,
  ResourceAccessUrlResponse,
  StudentResourceResponse,
  UpdateResourceDto,
} from '../dto/resources.dto';
import { Category } from '../entities/category.entity';
import { ResourceAccess } from '../entities/resource-access.entity';
import { Resource } from '../entities/resource.entity';
import { ConversionStatus, ResourceStatus } from '../enums/resource.enums';
import {
  RESOURCE_ACCESS_POLICY,
  type ResourceAccessPolicy,
} from '../policies/resource-access.policy';
import { FileValidationService } from './file-validation.service';

@Injectable()
export class ResourcesService {
  private readonly logger = new Logger(ResourcesService.name);

  constructor(
    @InjectRepository(Resource)
    private readonly resourcesRepository: Repository<Resource>,
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
    @InjectRepository(ResourceAccess)
    private readonly resourceAccessRepository: Repository<ResourceAccess>,
    private readonly scopeService: AcademicScopeService,
    private readonly fileValidation: FileValidationService,
    @Inject(STORAGE_SERVICE)
    private readonly storageService: StorageService,
    @Inject(RESOURCE_ACCESS_POLICY)
    private readonly accessPolicy: ResourceAccessPolicy,
  ) {}

  toAdminResponse(resource: Resource): AdminResourceResponse {
    return {
      id: resource.id,
      title: resource.title,
      description: resource.description,
      facultyId: resource.facultyId,
      departmentId: resource.departmentId,
      categoryId: resource.categoryId,
      semester: resource.semester,
      fileKind: resource.fileKind,
      originalName: resource.originalName,
      originalMimeType: resource.originalMimeType,
      originalSizeBytes: Number(resource.originalSizeBytes),
      viewMimeType: resource.viewMimeType,
      viewSizeBytes: resource.viewSizeBytes
        ? Number(resource.viewSizeBytes)
        : null,
      conversionStatus: resource.conversionStatus,
      conversionError: resource.conversionError,
      uploaderId: resource.uploaderId,
      status: resource.status,
      publishedAt: resource.publishedAt,
      createdAt: resource.createdAt,
      updatedAt: resource.updatedAt,
    };
  }

  toStudentResponse(resource: Resource): StudentResourceResponse {
    return {
      id: resource.id,
      title: resource.title,
      description: resource.description,
      departmentId: resource.departmentId,
      categoryId: resource.categoryId,
      semester: resource.semester,
      fileKind: resource.fileKind,
      viewMimeType: resource.viewMimeType,
      viewSizeBytes: resource.viewSizeBytes
        ? Number(resource.viewSizeBytes)
        : null,
      publishedAt: resource.publishedAt,
      createdAt: resource.createdAt,
    };
  }

  async create(
    user: AuthenticatedUser,
    dto: CreateResourceDto,
    file: Express.Multer.File,
  ): Promise<AdminResourceResponse> {
    try {
      const department =
        await this.scopeService.resolveDepartmentForCourseMutation(
          user,
          dto.departmentId,
        );

      const category = await this.categoriesRepository.findOne({
        where: { id: dto.categoryId, isActive: true },
      });
      if (!category) {
        throw new BadRequestException('Active category not found');
      }

      const validated = await this.fileValidation.validateTempFile(file);

      const conversionStatus = validated.spec.requiresConversion
        ? ConversionStatus.PENDING
        : ConversionStatus.NOT_REQUIRED;

      const requestedStatus = dto.status ?? ResourceStatus.DRAFT;
      if (
        requestedStatus === ResourceStatus.PUBLISHED &&
        conversionStatus !== ConversionStatus.NOT_REQUIRED
      ) {
        throw new BadRequestException(
          'Resource cannot be published while file conversion is pending',
        );
      }

      const originalStorageKey = `resources/original/${randomUUID()}${validated.extension}`;
      await this.storageService.uploadFromStream({
        key: originalStorageKey,
        stream: createReadStream(file.path),
        contentType: validated.mimeType,
        contentLength: validated.sizeBytes,
      });

      const resource = this.resourcesRepository.create({
        title: dto.title.trim(),
        description: dto.description?.trim() ?? null,
        facultyId: department.facultyId,
        departmentId: department.id,
        categoryId: category.id,
        semester: dto.semester ?? null,
        fileKind: validated.spec.fileKind,
        originalStorageKey,
        originalName: validated.sanitizedOriginalName,
        originalMimeType: validated.mimeType,
        originalSizeBytes: String(validated.sizeBytes),
        viewStorageKey: validated.spec.requiresConversion
          ? null
          : originalStorageKey,
        viewMimeType: validated.spec.requiresConversion
          ? null
          : validated.mimeType,
        viewSizeBytes: validated.spec.requiresConversion
          ? null
          : String(validated.sizeBytes),
        conversionStatus,
        conversionError: null,
        conversionAttempts: 0,
        uploaderId: user.id,
        status: requestedStatus,
        publishedAt:
          requestedStatus === ResourceStatus.PUBLISHED ? new Date() : null,
      });

      const saved = await this.resourcesRepository.save(resource);
      return this.toAdminResponse(saved);
    } finally {
      if (file?.path) {
        await rm(file.path, { force: true }).catch(() => undefined);
      }
    }
  }

  async findAllAdmin(
    user: AuthenticatedUser,
    query: ListAdminResourcesQueryDto,
  ): Promise<PaginatedResponse<AdminResourceResponse>> {
    const scope = await this.scopeService.resolveCourseListScope(
      user,
      query.departmentId,
    );

    const qb = this.resourcesRepository
      .createQueryBuilder('res')
      .where('res.deletedAt IS NULL');

    if (scope.facultyId) {
      qb.andWhere('res.facultyId = :facultyId', { facultyId: scope.facultyId });
    }
    if (scope.departmentId) {
      qb.andWhere('res.departmentId = :departmentId', {
        departmentId: scope.departmentId,
      });
    }
    if (query.categoryId) {
      qb.andWhere('res.categoryId = :categoryId', {
        categoryId: query.categoryId,
      });
    }
    if (query.status) {
      qb.andWhere('res.status = :status', { status: query.status });
    }
    if (query.semester !== undefined) {
      qb.andWhere('res.semester = :semester', { semester: query.semester });
    }
    if (query.conversionStatus) {
      qb.andWhere('res.conversionStatus = :conversionStatus', {
        conversionStatus: query.conversionStatus,
      });
    }

    const term = query.search?.trim();
    if (term) {
      qb.andWhere('res.title ILIKE :term', { term: `%${term}%` });
    }

    qb.orderBy('res.createdAt', 'DESC').skip(query.skip).take(query.limit);

    const [items, total] = await qb.getManyAndCount();
    return createPaginatedResponse(
      items.map((item) => this.toAdminResponse(item)),
      total,
      query,
    );
  }

  async findOneAdmin(
    user: AuthenticatedUser,
    id: string,
  ): Promise<AdminResourceResponse> {
    const resource = await this.findAdminResourceOrFail(user, id);
    return this.toAdminResponse(resource);
  }

  async update(
    user: AuthenticatedUser,
    id: string,
    dto: UpdateResourceDto,
  ): Promise<AdminResourceResponse> {
    const resource = await this.findAdminResourceOrFail(user, id);

    if (
      dto.categoryId !== undefined &&
      dto.categoryId !== resource.categoryId
    ) {
      const category = await this.categoriesRepository.findOne({
        where: { id: dto.categoryId, isActive: true },
      });
      if (!category) {
        throw new BadRequestException('Active category not found');
      }
      resource.categoryId = category.id;
    }

    if (dto.title !== undefined) {
      resource.title = dto.title.trim();
    }
    if (dto.description !== undefined) {
      resource.description =
        dto.description === null ? null : dto.description.trim();
    }
    if (dto.semester !== undefined) {
      resource.semester = dto.semester;
    }

    if (dto.status !== undefined) {
      if (
        dto.status === ResourceStatus.PUBLISHED &&
        resource.conversionStatus !== ConversionStatus.READY &&
        resource.conversionStatus !== ConversionStatus.NOT_REQUIRED
      ) {
        throw new BadRequestException(
          'Resource cannot be published until conversion is READY',
        );
      }

      resource.status = dto.status;
      if (dto.status === ResourceStatus.PUBLISHED && !resource.publishedAt) {
        resource.publishedAt = new Date();
      } else if (dto.status === ResourceStatus.DRAFT) {
        resource.publishedAt = null;
      }
    }

    const updated = await this.resourcesRepository.save(resource);
    return this.toAdminResponse(updated);
  }

  async replaceFile(
    user: AuthenticatedUser,
    id: string,
    file: Express.Multer.File,
  ): Promise<AdminResourceResponse> {
    try {
      const resource = await this.findAdminResourceOrFail(user, id);
      const validated = await this.fileValidation.validateTempFile(file);

      const oldOriginalKey = resource.originalStorageKey;
      const oldViewKey = resource.viewStorageKey;

      const newOriginalKey = `resources/original/${randomUUID()}${validated.extension}`;
      await this.storageService.uploadFromStream({
        key: newOriginalKey,
        stream: createReadStream(file.path),
        contentType: validated.mimeType,
        contentLength: validated.sizeBytes,
      });

      resource.fileKind = validated.spec.fileKind;
      resource.originalStorageKey = newOriginalKey;
      resource.originalName = validated.sanitizedOriginalName;
      resource.originalMimeType = validated.mimeType;
      resource.originalSizeBytes = String(validated.sizeBytes);
      resource.conversionAttempts = 0;
      resource.conversionError = null;

      if (validated.spec.requiresConversion) {
        resource.conversionStatus = ConversionStatus.PENDING;
        resource.viewStorageKey = null;
        resource.viewMimeType = null;
        resource.viewSizeBytes = null;
        resource.status = ResourceStatus.DRAFT;
        resource.publishedAt = null;
      } else {
        resource.conversionStatus = ConversionStatus.NOT_REQUIRED;
        resource.viewStorageKey = newOriginalKey;
        resource.viewMimeType = validated.mimeType;
        resource.viewSizeBytes = String(validated.sizeBytes);
      }

      const saved = await this.resourcesRepository.save(resource);

      await this.deleteStorageObjects([oldOriginalKey, oldViewKey]);
      return this.toAdminResponse(saved);
    } finally {
      if (file?.path) {
        await rm(file.path, { force: true }).catch(() => undefined);
      }
    }
  }

  async retryConversion(
    user: AuthenticatedUser,
    id: string,
  ): Promise<AdminResourceResponse> {
    const resource = await this.findAdminResourceOrFail(user, id);

    if (resource.conversionStatus !== ConversionStatus.FAILED) {
      throw new BadRequestException(
        'Only resources with FAILED conversion can be retried',
      );
    }

    resource.conversionStatus = ConversionStatus.PENDING;
    resource.conversionAttempts = 0;
    resource.conversionError = null;

    const saved = await this.resourcesRepository.save(resource);
    return this.toAdminResponse(saved);
  }

  async getAdminPreviewUrl(
    user: AuthenticatedUser,
    id: string,
  ): Promise<ResourceAccessUrlResponse> {
    const resource = await this.findAdminResourceOrFail(user, id);

    if (
      !resource.viewStorageKey ||
      !resource.viewMimeType ||
      (resource.conversionStatus !== ConversionStatus.READY &&
        resource.conversionStatus !== ConversionStatus.NOT_REQUIRED)
    ) {
      throw new BadRequestException('Resource view rendition is not ready yet');
    }

    const signed = await this.storageService.createSignedGetUrl({
      key: resource.viewStorageKey,
      contentType: resource.viewMimeType,
      contentDisposition: 'inline',
    });

    return {
      url: signed.url,
      expiresAt: signed.expiresAt,
      kind: resource.fileKind,
      mimeType: resource.viewMimeType,
    };
  }

  async remove(
    user: AuthenticatedUser,
    id: string,
  ): Promise<{ message: string }> {
    const resource = await this.findAdminResourceOrFail(user, id);
    const keysToDelete = [resource.originalStorageKey, resource.viewStorageKey];

    await this.resourcesRepository.softRemove(resource);
    await this.deleteStorageObjects(keysToDelete);

    return { message: 'Resource deleted successfully' };
  }

  async findAllStudent(
    student: AuthenticatedUser,
    query: ListStudentResourcesQueryDto,
  ): Promise<PaginatedResponse<StudentResourceResponse>> {
    if (!student.departmentId) {
      throw new NotFoundException('Student department not found');
    }

    const qb = this.resourcesRepository
      .createQueryBuilder('res')
      .where('res.deletedAt IS NULL')
      .andWhere('res.departmentId = :departmentId', {
        departmentId: student.departmentId,
      })
      .andWhere('res.status = :status', { status: ResourceStatus.PUBLISHED });

    if (query.categoryId) {
      qb.andWhere('res.categoryId = :categoryId', {
        categoryId: query.categoryId,
      });
    }

    if (query.semester !== undefined) {
      qb.andWhere('res.semester = :semester', { semester: query.semester });
    }

    const term = query.search?.trim();
    if (term) {
      qb.andWhere('res.title ILIKE :term', { term: `%${term}%` });
    }

    qb.orderBy('res.publishedAt', 'DESC').skip(query.skip).take(query.limit);

    const [items, total] = await qb.getManyAndCount();
    return createPaginatedResponse(
      items.map((item) => this.toStudentResponse(item)),
      total,
      query,
    );
  }

  async findOneStudent(
    student: AuthenticatedUser,
    id: string,
  ): Promise<StudentResourceResponse> {
    const resource = await this.resourcesRepository.findOne({ where: { id } });
    if (
      !resource ||
      resource.deletedAt !== null ||
      resource.status !== ResourceStatus.PUBLISHED ||
      resource.departmentId !== student.departmentId
    ) {
      throw new NotFoundException('Resource not found');
    }

    return this.toStudentResponse(resource);
  }

  async accessStudentResource(
    student: AuthenticatedUser,
    id: string,
  ): Promise<ResourceAccessUrlResponse> {
    const resource = await this.resourcesRepository.findOne({ where: { id } });
    if (!resource) {
      throw new NotFoundException('Resource not found');
    }

    if (!resource.viewStorageKey || !resource.viewMimeType) {
      throw new BadRequestException('Resource view rendition is unavailable');
    }

    await this.accessPolicy.assertCanAccess(student, resource);

    const signed = await this.storageService.createSignedGetUrl({
      key: resource.viewStorageKey,
      contentType: resource.viewMimeType,
      contentDisposition: 'inline',
    });

    return {
      url: signed.url,
      expiresAt: signed.expiresAt,
      kind: resource.fileKind,
      mimeType: resource.viewMimeType,
    };
  }

  private async findAdminResourceOrFail(
    user: AuthenticatedUser,
    id: string,
  ): Promise<Resource> {
    const resource = await this.resourcesRepository.findOne({ where: { id } });
    if (!resource || resource.deletedAt !== null) {
      throw new NotFoundException('Resource not found');
    }

    if (user.role === Role.ADMIN && resource.facultyId !== user.facultyId) {
      // Return 404 to avoid leaking existence of resources in other faculties.
      throw new NotFoundException('Resource not found');
    }

    return resource;
  }

  private async deleteStorageObjects(
    keys: Array<string | null | undefined>,
  ): Promise<void> {
    const uniqueKeys = [
      ...new Set(keys.filter((k): k is string => Boolean(k))),
    ];
    await Promise.all(
      uniqueKeys.map((key) =>
        this.storageService.delete(key).catch((err: unknown) => {
          this.logger.warn(
            `Failed to delete storage key ${key}: ${err instanceof Error ? err.message : String(err)}`,
          );
        }),
      ),
    );
  }
}
