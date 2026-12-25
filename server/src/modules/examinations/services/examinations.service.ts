import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { rm } from 'node:fs/promises';
import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { Role } from '../../../common/constants/roles.enum';
import { createPaginatedResponse } from '../../../common/helpers/pagination.helper';
import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { PaginatedResponse } from '../../../common/interfaces/paginated-response.interface';
import { Course } from '../../academic/entities/course.entity';
import { AcademicScopeService } from '../../academic/services/academic-scope.service';
import {
  ConversionStatus,
  FileKind,
} from '../../resources/enums/resource.enums';
import { ConversionService } from '../../resources/services/conversion.service';
import { FileValidationService } from '../../resources/services/file-validation.service';
import {
  STORAGE_SERVICE,
  type StorageService,
} from '../../storage/interfaces/storage-service.interface';
import {
  AdminExaminationResponse,
  CreateExaminationDto,
  ExamCourseSummary,
  ExaminationAccessUrlResponse,
  ExamYearSummary,
  ListAdminExaminationsQueryDto,
  ListStudentExaminationsQueryDto,
  StudentExaminationResponse,
  UpdateExaminationDto,
} from '../dto/examinations.dto';
import { ExaminationAccess } from '../entities/examination-access.entity';
import { Examination } from '../entities/examination.entity';
import {
  EXAMINATION_ACCESS_POLICY,
  type ExaminationAccessPolicy,
} from '../policies/examination-access.policy';

const ALLOWED_EXAM_FILE_KINDS: FileKind[] = [FileKind.DOCUMENT, FileKind.IMAGE];

@Injectable()
export class ExaminationsService implements OnModuleInit {
  private readonly logger = new Logger(ExaminationsService.name);

  constructor(
    @InjectRepository(Examination)
    private readonly examinationsRepository: Repository<Examination>,
    @InjectRepository(ExaminationAccess)
    private readonly accessRepository: Repository<ExaminationAccess>,
    @InjectRepository(Course)
    private readonly coursesRepository: Repository<Course>,
    private readonly scopeService: AcademicScopeService,
    private readonly fileValidation: FileValidationService,
    private readonly conversionService: ConversionService,
    @Inject(STORAGE_SERVICE)
    private readonly storageService: StorageService,
    @Inject(EXAMINATION_ACCESS_POLICY)
    private readonly accessPolicy: ExaminationAccessPolicy,
  ) {}

  onModuleInit(): void {
    this.conversionService.registerTarget({
      name: 'examination',
      viewKeyPrefix: 'examinations/view',
      recoverStuckJobs: async () => {
        const res = await this.examinationsRepository.update(
          { conversionStatus: ConversionStatus.PROCESSING },
          { conversionStatus: ConversionStatus.PENDING },
        );
        return res.affected ?? 0;
      },
      claimNextPending: async () => {
        const next = await this.examinationsRepository.findOne({
          where: { conversionStatus: ConversionStatus.PENDING },
          order: { createdAt: 'ASC' },
        });
        if (!next) return null;

        const claimed = await this.examinationsRepository.update(
          { id: next.id, conversionStatus: ConversionStatus.PENDING },
          { conversionStatus: ConversionStatus.PROCESSING },
        );
        if ((claimed.affected ?? 0) === 0) return null;
        return next;
      },
      markReady: async (id, viewStorageKey, viewSizeBytes) => {
        await this.examinationsRepository.update(
          { id },
          {
            viewStorageKey,
            viewMimeType: 'application/pdf',
            viewSizeBytes: String(viewSizeBytes),
            conversionStatus: ConversionStatus.READY,
            conversionError: null,
          },
        );
      },
      markFailedOrRetry: async (id, nextAttempts, nextStatus, error) => {
        await this.examinationsRepository.update(
          { id },
          {
            conversionAttempts: nextAttempts,
            conversionStatus: nextStatus,
            conversionError: error,
          },
        );
      },
    });
  }

  toAdminResponse(exam: Examination): AdminExaminationResponse {
    return {
      id: exam.id,
      title: exam.title,
      facultyId: exam.facultyId,
      departmentId: exam.departmentId,
      courseId: exam.courseId,
      courseName: exam.course?.name,
      courseCode: exam.course?.code,
      year: exam.year,
      semester: exam.semester,
      type: exam.type,
      fileKind: exam.fileKind,
      originalName: exam.originalName,
      originalMimeType: exam.originalMimeType,
      originalSizeBytes: Number(exam.originalSizeBytes),
      viewMimeType: exam.viewMimeType,
      viewSizeBytes: exam.viewSizeBytes ? Number(exam.viewSizeBytes) : null,
      conversionStatus: exam.conversionStatus,
      conversionError: exam.conversionError,
      uploaderId: exam.uploaderId,
      createdAt: exam.createdAt,
      updatedAt: exam.updatedAt,
    };
  }

  toStudentResponse(exam: Examination): StudentExaminationResponse {
    return {
      id: exam.id,
      title: exam.title,
      departmentId: exam.departmentId,
      courseId: exam.courseId,
      courseName: exam.course?.name,
      courseCode: exam.course?.code,
      year: exam.year,
      semester: exam.semester,
      type: exam.type,
      fileKind: exam.fileKind,
      viewMimeType: exam.viewMimeType,
      viewSizeBytes: exam.viewSizeBytes ? Number(exam.viewSizeBytes) : null,
      createdAt: exam.createdAt,
    };
  }

  async create(
    user: AuthenticatedUser,
    dto: CreateExaminationDto,
    file: Express.Multer.File,
  ): Promise<AdminExaminationResponse> {
    try {
      const department =
        await this.scopeService.resolveDepartmentForCourseMutation(
          user,
          dto.departmentId,
        );

      const course = await this.coursesRepository.findOne({
        where: { id: dto.courseId },
      });
      if (!course || course.departmentId !== department.id) {
        throw new BadRequestException(
          'Selected course does not belong to the selected department',
        );
      }

      const validated = await this.fileValidation.validateTempFile(
        file,
        ALLOWED_EXAM_FILE_KINDS,
      );

      const conversionStatus = validated.spec.requiresConversion
        ? ConversionStatus.PENDING
        : ConversionStatus.NOT_REQUIRED;

      const originalStorageKey = `examinations/original/${randomUUID()}${validated.extension}`;
      await this.storageService.uploadFromStream({
        key: originalStorageKey,
        stream: createReadStream(file.path),
        contentType: validated.mimeType,
        contentLength: validated.sizeBytes,
      });

      const exam = this.examinationsRepository.create({
        title: dto.title.trim(),
        facultyId: department.facultyId,
        departmentId: department.id,
        courseId: course.id,
        year: dto.year,
        semester: dto.semester ?? null,
        type: dto.type,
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
      });

      const saved = await this.examinationsRepository.save(exam);
      saved.course = course;
      return this.toAdminResponse(saved);
    } finally {
      if (file?.path) {
        await rm(file.path, { force: true }).catch(() => undefined);
      }
    }
  }

  async findAllAdmin(
    user: AuthenticatedUser,
    query: ListAdminExaminationsQueryDto,
  ): Promise<PaginatedResponse<AdminExaminationResponse>> {
    const scope = await this.scopeService.resolveCourseListScope(
      user,
      query.departmentId,
    );

    const qb = this.examinationsRepository
      .createQueryBuilder('exam')
      .innerJoinAndSelect('exam.course', 'course')
      .where('exam.deletedAt IS NULL');

    if (scope.facultyId) {
      qb.andWhere('exam.facultyId = :facultyId', {
        facultyId: scope.facultyId,
      });
    }
    if (scope.departmentId) {
      qb.andWhere('exam.departmentId = :departmentId', {
        departmentId: scope.departmentId,
      });
    }
    if (query.courseId) {
      qb.andWhere('exam.courseId = :courseId', { courseId: query.courseId });
    }
    if (query.year !== undefined) {
      qb.andWhere('exam.year = :year', { year: query.year });
    }
    if (query.type) {
      qb.andWhere('exam.type = :type', { type: query.type });
    }
    if (query.semester !== undefined) {
      qb.andWhere('exam.semester = :semester', { semester: query.semester });
    }
    if (query.conversionStatus) {
      qb.andWhere('exam.conversionStatus = :conversionStatus', {
        conversionStatus: query.conversionStatus,
      });
    }

    const term = query.search?.trim();
    if (term) {
      qb.andWhere(
        new Brackets((sub) => {
          sub
            .where('exam.title ILIKE :term', { term: `%${term}%` })
            .orWhere('course.name ILIKE :term', { term: `%${term}%` })
            .orWhere('course.code ILIKE :term', { term: `%${term}%` });
        }),
      );
    }

    qb.orderBy('exam.year', 'DESC')
      .addOrderBy('exam.createdAt', 'DESC')
      .skip(query.skip)
      .take(query.limit);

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
  ): Promise<AdminExaminationResponse> {
    const exam = await this.findAdminExamOrFail(user, id);
    return this.toAdminResponse(exam);
  }

  async update(
    user: AuthenticatedUser,
    id: string,
    dto: UpdateExaminationDto,
  ): Promise<AdminExaminationResponse> {
    const exam = await this.findAdminExamOrFail(user, id);

    if (dto.courseId !== undefined && dto.courseId !== exam.courseId) {
      const course = await this.coursesRepository.findOne({
        where: { id: dto.courseId },
      });
      if (!course || course.departmentId !== exam.departmentId) {
        throw new BadRequestException(
          'Course must belong to the same department as the examination',
        );
      }
      exam.courseId = course.id;
      exam.course = course;
    }

    if (dto.title !== undefined) {
      exam.title = dto.title.trim();
    }
    if (dto.year !== undefined) {
      exam.year = dto.year;
    }
    if (dto.type !== undefined) {
      exam.type = dto.type;
    }
    if (dto.semester !== undefined) {
      exam.semester = dto.semester;
    }

    const saved = await this.examinationsRepository.save(exam);
    return this.toAdminResponse(saved);
  }

  async replaceFile(
    user: AuthenticatedUser,
    id: string,
    file: Express.Multer.File,
  ): Promise<AdminExaminationResponse> {
    try {
      const exam = await this.findAdminExamOrFail(user, id);
      const validated = await this.fileValidation.validateTempFile(
        file,
        ALLOWED_EXAM_FILE_KINDS,
      );

      const oldOriginalKey = exam.originalStorageKey;
      const oldViewKey = exam.viewStorageKey;

      const newOriginalKey = `examinations/original/${randomUUID()}${validated.extension}`;
      await this.storageService.uploadFromStream({
        key: newOriginalKey,
        stream: createReadStream(file.path),
        contentType: validated.mimeType,
        contentLength: validated.sizeBytes,
      });

      exam.fileKind = validated.spec.fileKind;
      exam.originalStorageKey = newOriginalKey;
      exam.originalName = validated.sanitizedOriginalName;
      exam.originalMimeType = validated.mimeType;
      exam.originalSizeBytes = String(validated.sizeBytes);
      exam.conversionAttempts = 0;
      exam.conversionError = null;

      if (validated.spec.requiresConversion) {
        exam.conversionStatus = ConversionStatus.PENDING;
        exam.viewStorageKey = null;
        exam.viewMimeType = null;
        exam.viewSizeBytes = null;
      } else {
        exam.conversionStatus = ConversionStatus.NOT_REQUIRED;
        exam.viewStorageKey = newOriginalKey;
        exam.viewMimeType = validated.mimeType;
        exam.viewSizeBytes = String(validated.sizeBytes);
      }

      const saved = await this.examinationsRepository.save(exam);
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
  ): Promise<AdminExaminationResponse> {
    const exam = await this.findAdminExamOrFail(user, id);
    if (exam.conversionStatus !== ConversionStatus.FAILED) {
      throw new BadRequestException(
        'Only examinations with FAILED conversion can be retried',
      );
    }

    exam.conversionStatus = ConversionStatus.PENDING;
    exam.conversionAttempts = 0;
    exam.conversionError = null;

    const saved = await this.examinationsRepository.save(exam);
    return this.toAdminResponse(saved);
  }

  async getAdminPreviewUrl(
    user: AuthenticatedUser,
    id: string,
  ): Promise<ExaminationAccessUrlResponse> {
    const exam = await this.findAdminExamOrFail(user, id);

    if (
      !exam.viewStorageKey ||
      !exam.viewMimeType ||
      (exam.conversionStatus !== ConversionStatus.READY &&
        exam.conversionStatus !== ConversionStatus.NOT_REQUIRED)
    ) {
      throw new BadRequestException(
        'Examination view rendition is not ready yet',
      );
    }

    const signed = await this.storageService.createSignedGetUrl({
      key: exam.viewStorageKey,
      contentType: exam.viewMimeType,
      contentDisposition: 'inline',
    });

    return {
      url: signed.url,
      expiresAt: signed.expiresAt,
      kind: exam.fileKind,
      mimeType: exam.viewMimeType,
    };
  }

  async remove(
    user: AuthenticatedUser,
    id: string,
  ): Promise<{ message: string }> {
    const exam = await this.findAdminExamOrFail(user, id);
    const keysToDelete = [exam.originalStorageKey, exam.viewStorageKey];

    await this.examinationsRepository.softRemove(exam);
    await this.deleteStorageObjects(keysToDelete);

    return { message: 'Examination deleted successfully' };
  }

  async listStudentYears(
    student: AuthenticatedUser,
  ): Promise<ExamYearSummary[]> {
    if (!student.departmentId) {
      return [];
    }

    const rows = await this.examinationsRepository
      .createQueryBuilder('exam')
      .select('exam.year', 'year')
      .addSelect('COUNT(*)::int', 'count')
      .where('exam.deletedAt IS NULL')
      .andWhere('exam.departmentId = :departmentId', {
        departmentId: student.departmentId,
      })
      .andWhere('exam.conversionStatus IN (:...readyStatuses)', {
        readyStatuses: [ConversionStatus.READY, ConversionStatus.NOT_REQUIRED],
      })
      .groupBy('exam.year')
      .orderBy('exam.year', 'DESC')
      .getRawMany<{ year: number; count: number }>();

    return rows.map((r) => ({
      year: Number(r.year),
      count: Number(r.count),
    }));
  }

  async listStudentYearCourses(
    student: AuthenticatedUser,
    year: number,
  ): Promise<ExamCourseSummary[]> {
    if (!student.departmentId) {
      return [];
    }

    const rows = await this.examinationsRepository
      .createQueryBuilder('exam')
      .innerJoin('exam.course', 'course')
      .select('course.id', 'courseId')
      .addSelect('course.name', 'courseName')
      .addSelect('course.code', 'courseCode')
      .addSelect('COUNT(*)::int', 'count')
      .where('exam.deletedAt IS NULL')
      .andWhere('exam.departmentId = :departmentId', {
        departmentId: student.departmentId,
      })
      .andWhere('exam.year = :year', { year })
      .andWhere('exam.conversionStatus IN (:...readyStatuses)', {
        readyStatuses: [ConversionStatus.READY, ConversionStatus.NOT_REQUIRED],
      })
      .groupBy('course.id')
      .addGroupBy('course.name')
      .addGroupBy('course.code')
      .orderBy('course.name', 'ASC')
      .getRawMany<{
        courseId: string;
        courseName: string;
        courseCode: string;
        count: number;
      }>();

    return rows.map((r) => ({
      courseId: r.courseId,
      courseName: r.courseName,
      courseCode: r.courseCode,
      count: Number(r.count),
    }));
  }

  async findAllStudent(
    student: AuthenticatedUser,
    query: ListStudentExaminationsQueryDto,
  ): Promise<PaginatedResponse<StudentExaminationResponse>> {
    if (!student.departmentId) {
      throw new NotFoundException('Student department not found');
    }

    const qb = this.examinationsRepository
      .createQueryBuilder('exam')
      .innerJoinAndSelect('exam.course', 'course')
      .where('exam.deletedAt IS NULL')
      .andWhere('exam.departmentId = :departmentId', {
        departmentId: student.departmentId,
      })
      .andWhere('exam.conversionStatus IN (:...readyStatuses)', {
        readyStatuses: [ConversionStatus.READY, ConversionStatus.NOT_REQUIRED],
      });

    if (query.year !== undefined) {
      qb.andWhere('exam.year = :year', { year: query.year });
    }
    if (query.courseId) {
      qb.andWhere('exam.courseId = :courseId', { courseId: query.courseId });
    }
    if (query.type) {
      qb.andWhere('exam.type = :type', { type: query.type });
    }
    if (query.semester !== undefined) {
      qb.andWhere('exam.semester = :semester', { semester: query.semester });
    }

    const term = query.search?.trim();
    if (term) {
      qb.andWhere(
        new Brackets((sub) => {
          sub
            .where('exam.title ILIKE :term', { term: `%${term}%` })
            .orWhere('course.name ILIKE :term', { term: `%${term}%` })
            .orWhere('course.code ILIKE :term', { term: `%${term}%` });
        }),
      );
    }

    qb.orderBy('exam.year', 'DESC')
      .addOrderBy('course.name', 'ASC')
      .skip(query.skip)
      .take(query.limit);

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
  ): Promise<StudentExaminationResponse> {
    const exam = await this.examinationsRepository.findOne({
      where: { id },
      relations: { course: true },
    });

    if (
      !exam ||
      exam.deletedAt !== null ||
      exam.departmentId !== student.departmentId ||
      (exam.conversionStatus !== ConversionStatus.READY &&
        exam.conversionStatus !== ConversionStatus.NOT_REQUIRED)
    ) {
      throw new NotFoundException('Examination not found');
    }

    return this.toStudentResponse(exam);
  }

  async accessStudentExamination(
    student: AuthenticatedUser,
    id: string,
  ): Promise<ExaminationAccessUrlResponse> {
    const exam = await this.examinationsRepository.findOne({ where: { id } });
    if (!exam) {
      throw new NotFoundException('Examination not found');
    }

    if (!exam.viewStorageKey || !exam.viewMimeType) {
      throw new BadRequestException(
        'Examination view rendition is unavailable',
      );
    }

    await this.accessPolicy.assertCanAccess(student, exam);

    const signed = await this.storageService.createSignedGetUrl({
      key: exam.viewStorageKey,
      contentType: exam.viewMimeType,
      contentDisposition: 'inline',
    });

    return {
      url: signed.url,
      expiresAt: signed.expiresAt,
      kind: exam.fileKind,
      mimeType: exam.viewMimeType,
    };
  }

  private async findAdminExamOrFail(
    user: AuthenticatedUser,
    id: string,
  ): Promise<Examination> {
    const exam = await this.examinationsRepository.findOne({
      where: { id },
      relations: { course: true },
    });
    if (!exam || exam.deletedAt !== null) {
      throw new NotFoundException('Examination not found');
    }

    if (user.role === Role.ADMIN && exam.facultyId !== user.facultyId) {
      throw new NotFoundException('Examination not found');
    }

    return exam;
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
