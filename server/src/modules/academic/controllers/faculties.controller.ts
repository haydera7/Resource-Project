import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '../../../common/constants/roles.enum';
import { Roles } from '../../../common/decorators/roles.decorator';
import {
  CreateFacultyDto,
  ListFacultiesQueryDto,
  UpdateFacultyDto,
} from '../dto/faculties.dto';
import { FacultiesService } from '../services/faculties.service';

@ApiTags('Faculties')
@ApiBearerAuth('access-token')
@Controller('faculties')
export class FacultiesController {
  constructor(private readonly facultiesService: FacultiesService) {}

  @Get()
  @Roles(Role.SUPER_ADMIN, Role.ADMIN, Role.STUDENT)
  @ApiOperation({
    summary:
      'List faculties (paginated & searchable). Accessible to any authenticated user.',
  })
  findAll(@Query() query: ListFacultiesQueryDto) {
    return this.facultiesService.findAll(query);
  }

  @Get(':id')
  @Roles(Role.SUPER_ADMIN, Role.ADMIN, Role.STUDENT)
  @ApiOperation({
    summary: 'Get faculty details with department count (authenticated).',
  })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.facultiesService.findOne(id);
  }

  @Post()
  @Roles(Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Create a faculty (SUPER_ADMIN only).' })
  create(@Body() dto: CreateFacultyDto) {
    return this.facultiesService.create(dto);
  }

  @Patch(':id')
  @Roles(Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update a faculty (SUPER_ADMIN only).' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateFacultyDto,
  ) {
    return this.facultiesService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.SUPER_ADMIN)
  @ApiOperation({
    summary:
      'Delete a faculty (SUPER_ADMIN only; blocked with 409 if dependents exist).',
  })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.facultiesService.remove(id);
  }
}
