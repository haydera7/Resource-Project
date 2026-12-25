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
  CreateResourceDto,
  ListAdminResourcesQueryDto,
  UpdateResourceDto,
} from '../dto/resources.dto';
import { ResourcesService } from '../services/resources.service';

const tempDiskStorage = diskStorage({
  destination: tmpdir(),
  filename: (_req, _file, cb) => {
    cb(null, `srms-upload-${randomUUID()}`);
  },
});

@ApiTags('Resources (Admin)')
@ApiBearerAuth('access-token')
@Roles(Role.SUPER_ADMIN, Role.ADMIN)
@Controller('resources')
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file', { storage: tempDiskStorage }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file', 'title', 'departmentId', 'categoryId'],
      properties: {
        file: { type: 'string', format: 'binary' },
        title: { type: 'string' },
        description: { type: 'string' },
        departmentId: { type: 'string', format: 'uuid' },
        categoryId: { type: 'string', format: 'uuid' },
        semester: { type: 'integer', minimum: 1, maximum: 12 },
        status: { type: 'string', enum: ['DRAFT', 'PUBLISHED'] },
      },
    },
  })
  @ApiOperation({
    summary:
      'Upload a new resource (SUPER_ADMIN or ADMIN within assigned faculty).',
  })
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateResourceDto,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    if (!file) {
      throw new BadRequestException('File is required');
    }
    return this.resourcesService.create(user, dto, file);
  }

  @Get()
  @ApiOperation({
    summary:
      'List resources (paginated, searchable, filterable; ADMIN scoped to own faculty).',
  })
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListAdminResourcesQueryDto,
  ) {
    return this.resourcesService.findAllAdmin(user, query);
  }

  @Get(':id')
  @ApiOperation({
    summary:
      'Get resource metadata (ADMIN scoped to own faculty; 404 for cross-faculty IDs).',
  })
  findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.resourcesService.findOneAdmin(user, id);
  }

  @Patch(':id')
  @ApiOperation({
    summary:
      'Update resource metadata or publish/unpublish (cannot publish until conversion is READY).',
  })
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateResourceDto,
  ) {
    return this.resourcesService.update(user, id, dto);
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
      'Replace resource file, re-run conversion, and delete old objects.',
  })
  replaceFile(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    if (!file) {
      throw new BadRequestException('File is required');
    }
    return this.resourcesService.replaceFile(user, id, file);
  }

  @Post(':id/retry-conversion')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retry a FAILED document/presentation conversion.' })
  retryConversion(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.resourcesService.retryConversion(user, id);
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
    return this.resourcesService.getAdminPreviewUrl(user, id);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Soft-delete a resource and delete its stored objects.',
  })
  remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.resourcesService.remove(user, id);
  }
}
