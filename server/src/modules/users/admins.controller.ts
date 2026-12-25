import {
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
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '../../common/constants/roles.enum';
import { Roles } from '../../common/decorators/roles.decorator';
import { AdminsService } from './admins.service';
import {
  CreateAdminDto,
  ListAdminsQueryDto,
  ResetAdminPasswordDto,
  UpdateAdminDto,
} from './dto/admins.dto';

@ApiTags('Admins (Super Admin)')
@ApiBearerAuth('access-token')
@Roles(Role.SUPER_ADMIN)
@Controller('admins')
export class AdminsController {
  constructor(private readonly adminsService: AdminsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a faculty admin account' })
  create(@Body() dto: CreateAdminDto) {
    return this.adminsService.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'List faculty admin accounts (paginated & searchable)',
  })
  findAll(@Query() query: ListAdminsQueryDto) {
    return this.adminsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a faculty admin account by ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update admin fullName, assigned faculty, or status',
  })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateAdminDto) {
    return this.adminsService.update(id, dto);
  }

  @Post(':id/reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset an admin password and revoke active tokens' })
  resetPassword(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ResetAdminPasswordDto,
  ) {
    return this.adminsService.resetPassword(id, dto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Soft-delete an admin account and revoke all their tokens',
  })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminsService.remove(id);
  }
}
