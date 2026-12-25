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
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import {
  CreateDepartmentDto,
  ListDepartmentsQueryDto,
  UpdateDepartmentDto,
} from '../dto/departments.dto';
import { DepartmentsService } from '../services/departments.service';

@ApiTags('Departments')
@ApiBearerAuth('access-token')
@Roles(Role.SUPER_ADMIN, Role.ADMIN)
@Controller('departments')
export class DepartmentsController {
  constructor(private readonly departmentsService: DepartmentsService) {}

  @Get()
  @ApiOperation({
    summary:
      'List departments (paginated, searchable). SUPER_ADMIN sees all; ADMIN is scoped to their assigned faculty (403 if filtering another faculty).',
  })
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListDepartmentsQueryDto,
  ) {
    return this.departmentsService.findAll(user, query);
  }

  @Get(':id')
  @ApiOperation({
    summary:
      'Get department details with course count (SUPER_ADMIN or ADMIN within assigned faculty; 404 for cross-faculty IDs).',
  })
  findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.departmentsService.findOne(user, id);
  }

  @Post()
  @ApiOperation({
    summary:
      'Create a department. SUPER_ADMIN specifies facultyId; ADMIN is forced to their assigned faculty (403 on mismatch).',
  })
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateDepartmentDto,
  ) {
    return this.departmentsService.create(user, dto);
  }

  @Patch(':id')
  @ApiOperation({
    summary:
      'Update a department (SUPER_ADMIN or ADMIN within assigned faculty; ADMIN cannot move to another faculty).',
  })
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateDepartmentDto,
  ) {
    return this.departmentsService.update(user, id, dto);
  }

  @Delete(':id')
  @ApiOperation({
    summary:
      'Delete a department (SUPER_ADMIN or ADMIN within assigned faculty; blocked with 409 if dependents exist).',
  })
  remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.departmentsService.remove(user, id);
  }
}
