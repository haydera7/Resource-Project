import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { diskStorage } from 'multer';
import { Role } from '../../../common/constants/roles.enum';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import {
  CreateExaminationDto,
  ListAdminExaminationsQueryDto,
  UpdateExaminationDto,
} from '../dto/examinations.dto';
import { ExaminationsService } from '../services/examinations.service';

const tempDiskStorage = diskStorage({
  destination: tmpdir(),
  filename: (_req, _file, cb) => {
    cb(null, `srms-exam-upload-${randomUUID()}`);
  },
});

@ApiTags('Examinations (Admin)')
@ApiBearerAuth('access-token')
@Roles(Role.SUPER_ADMIN, Role.ADMIN)
@Controller('examinations')
export class ExaminationsController {
  constructor(private readonly examinationsService: ExaminationsService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file', { storage: tempDiskStorage }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file', 'title', 'departmentId', 'courseId', 'year', 'type'],
      properties: {
        file: { type: 'string', format: 'binary' },
        title: { type: 'string' },
        departmentId: { type: 'string', format: 'uuid' },
        courseId: { type: 'string', format: 'uuid' },
        year: { type: 'integer', minimum: 1900, maximum: 2100 },
        type: {
          type: 'string',
          enum: ['MIDTERM', 'FINAL', 'SUPPLEMENTARY', 'QUIZ', 'OTHER'],
        },
        semester: { type: 'integer', minimum: 1, maximum: 12 },
      },
    },
  })
  @ApiOperation({
    summary:
      'Upload a previous examination (PDF, DOC, DOCX, or image; SUPER_ADMIN or ADMIN within assigned faculty).',
  })
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateExaminationDto,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    if (!file) {
      throw new BadRequestException('File is required');
    }
    return this.examinationsService.create(user, dto, file);
  }

  @Get()
  @ApiOperation({
    summary:
      'List examinations (paginated, searchable by title/course; ADMIN scoped to own faculty).',
  })
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListAdminExaminationsQueryDto,
  ) {
    return this.examinationsService.findAllAdmin(user, query);
  }

  @Get(':id')
  @ApiOperation({
    summary:
      'Get examination details (ADMIN scoped to own faculty; 404 for cross-faculty IDs).',
  })
  findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.examinationsService.findOneAdmin(user, id);
  }

  @Patch(':id')
  @ApiOperation({
    summary:
      'Update examination metadata (course must belong to the same department).',
  })
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateExaminationDto,
  ) {
    return this.examinationsService.update(user, id, dto);
  }

  @Put(':id/file')
  @UseInterceptors(FileInterceptor('file', { storage: tempDiskStorage }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiOperation({
    summary:
      'Replace examination file, re-run conversion, and delete old objects.',
  })
  replaceFile(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    if (!file) {
      throw new BadRequestException('File is required');
    }
    return this.examinationsService.replaceFile(user, id, file);
  }

  @Post(':id/retry-conversion')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retry a FAILED examination conversion.' })
  retryConversion(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.examinationsService.retryConversion(user, id);
  }

  @Get(':id/preview-url')
  @ApiOperation({
    summary:
      'Get short-lived signed inline preview URL for admin (faculty-scoped).',
  })
  previewUrl(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.examinationsService.getAdminPreviewUrl(user, id);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Soft-delete an examination and delete its stored objects.',
  })
  remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.examinationsService.remove(user, id);
  }
}
