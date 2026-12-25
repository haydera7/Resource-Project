import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Role } from '../../../common/constants/roles.enum';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { ListStudentResourcesQueryDto } from '../dto/resources.dto';
import { ResourcesService } from '../services/resources.service';

@ApiTags('Student Resources')
@ApiBearerAuth('access-token')
@Roles(Role.STUDENT)
@Controller('student/resources')
export class StudentResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  @Get()
  @ApiOperation({
    summary:
      'List published resources in the authenticated student department (paginated, searchable).',
  })
  findAll(
    @CurrentUser() student: AuthenticatedUser,
    @Query() query: ListStudentResourcesQueryDto,
  ) {
    return this.resourcesService.findAllStudent(student, query);
  }

  @Get(':id')
  @ApiOperation({
    summary:
      'Get published resource metadata in the student department (404 otherwise).',
  })
  findOne(
    @CurrentUser() student: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.resourcesService.findOneStudent(student, id);
  }

  @Post(':id/access')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Check access policy, record ResourceAccess, and return short-lived inline signed URL.',
  })
  access(
    @CurrentUser() student: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.resourcesService.accessStudentResource(student, id);
  }
}
