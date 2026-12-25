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
import { Role } from '../../../common/constants/roles.enum';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import {
  CreateBankAccountDto,
  ListBankAccountAuditLogsQueryDto,
  ListBankAccountsQueryDto,
  UpdateBankAccountDto,
} from '../dto/bank-accounts.dto';
import { BankAccountStatus } from '../enums/bank-account.enums';
import { BankAccountsService } from '../services/bank-accounts.service';

@ApiTags('Receiving Bank Accounts (Super Admin)')
@ApiBearerAuth('access-token')
@Roles(Role.SUPER_ADMIN)
@Controller('bank-accounts')
export class BankAccountsController {
  constructor(private readonly bankAccountsService: BankAccountsService) {}

  @Post()
  @ApiOperation({
    summary:
      'Create a receiving bank or mobile money account (SUPER_ADMIN only).',
  })
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateBankAccountDto,
  ) {
    return this.bankAccountsService.create(user.id, dto);
  }

  @Get()
  @ApiOperation({
    summary:
      'List receiving bank accounts (paginated, searchable, filterable by status and type; SUPER_ADMIN only).',
  })
  findAll(@Query() query: ListBankAccountsQueryDto) {
    return this.bankAccountsService.findAllAdmin(query);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get receiving bank account details (SUPER_ADMIN only).',
  })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.bankAccountsService.findOneAdmin(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary:
      'Update receiving bank account details and record audit log (SUPER_ADMIN only).',
  })
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBankAccountDto,
  ) {
    return this.bankAccountsService.update(user.id, id, dto);
  }

  @Post(':id/activate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Activate a receiving bank account (SUPER_ADMIN only).',
  })
  activate(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.bankAccountsService.setStatus(
      user.id,
      id,
      BankAccountStatus.ACTIVE,
    );
  }

  @Post(':id/deactivate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Deactivate a receiving bank account (SUPER_ADMIN only).',
  })
  deactivate(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.bankAccountsService.setStatus(
      user.id,
      id,
      BankAccountStatus.INACTIVE,
    );
  }

  @Delete(':id')
  @ApiOperation({
    summary:
      'Soft-delete an unreferenced receiving bank account (409 if referenced by pending payments; SUPER_ADMIN only).',
  })
  remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.bankAccountsService.remove(user.id, id);
  }

  @Get(':id/audit-log')
  @ApiOperation({
    summary:
      'List append-only audit log entries for a bank account, newest first (SUPER_ADMIN only).',
  })
  listAuditLogs(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: ListBankAccountAuditLogsQueryDto,
  ) {
    return this.bankAccountsService.listAuditLogs(id, query);
  }
}
