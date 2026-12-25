import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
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
import { ListStudentExaminationsQueryDto } from '../dto/examinations.dto';
import { ExaminationsService } from '../services/examinations.service';

@ApiTags('Student Examinations')
@ApiBearerAuth('access-token')
@Roles(Role.STUDENT)
@Controller('student/examinations')
export class StudentExaminationsController {
  constructor(private readonly examinationsService: ExaminationsService) {}

  @Get('years')
  @ApiOperation({
    summary:
      'List years with available examinations in the student department, newest first.',
  })
  listYears(@CurrentUser() student: AuthenticatedUser) {
    return this.examinationsService.listStudentYears(student);
  }

  @Get('years/:year/courses')
  @ApiOperation({
    summary:
      'List courses with available examinations for a given year in the student department.',
  })
  listYearCourses(
    @CurrentUser() student: AuthenticatedUser,
    @Param('year', ParseIntPipe) year: number,
  ) {
    return this.examinationsService.listStudentYearCourses(student, year);
  }

  @Get()
  @ApiOperation({
    summary:
      'List available examinations in the student department (paginated, filterable, searchable).',
  })
  findAll(
    @CurrentUser() student: AuthenticatedUser,
    @Query() query: ListStudentExaminationsQueryDto,
  ) {
    return this.examinationsService.findAllStudent(student, query);
  }

  @Get(':id')
  @ApiOperation({
    summary:
      'Get available examination metadata in the student department (404 otherwise).',
  })
  findOne(
    @CurrentUser() student: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.examinationsService.findOneStudent(student, id);
  }

  @Post(':id/access')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Check ExaminationAccessPolicy, record ExaminationAccess, and return short-lived inline signed URL.',
  })
  access(
    @CurrentUser() student: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.examinationsService.accessStudentExamination(student, id);
  }
}
