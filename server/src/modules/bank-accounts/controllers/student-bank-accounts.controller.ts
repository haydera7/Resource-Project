import { Controller, Get, Header } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '../../../common/constants/roles.enum';
import { Roles } from '../../../common/decorators/roles.decorator';
import { BankAccountsService } from '../services/bank-accounts.service';

@ApiTags('Student Bank Accounts')
@ApiBearerAuth('access-token')
@Roles(Role.STUDENT)
@Controller('student/bank-accounts')
export class StudentBankAccountsController {
  constructor(private readonly bankAccountsService: BankAccountsService) {}

  @Get()
  @Header('Cache-Control', 'no-store, private, max-age=0')
  @ApiOperation({
    summary:
      'List active receiving bank accounts for student payments (STUDENT only; no internal or audit fields).',
  })
  listActive() {
    return this.bankAccountsService.listStudentActive();
  }
}
