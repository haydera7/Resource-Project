import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { AcademicService } from './academic.service';

@ApiTags('Academic (Public)')
@Public()
@Controller('academic')
export class AcademicController {
  constructor(private readonly academicService: AcademicService) {}

  @Get('faculties')
  @ApiOperation({ summary: 'List faculties for registration (public)' })
  listFaculties(@Query() query: PaginationQueryDto) {
    return this.academicService.listFaculties(query);
  }

  @Get('faculties/:id/departments')
  @ApiOperation({
    summary: 'List departments belonging to a faculty (public)',
  })
  listDepartmentsByFaculty(
    @Param('id', ParseUUIDPipe) facultyId: string,
    @Query() query: PaginationQueryDto,
  ) {
    return this.academicService.listDepartmentsByFaculty(facultyId, query);
  }
}
