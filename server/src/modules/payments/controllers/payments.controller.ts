import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '../../../common/constants/roles.enum';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import {
  ListAdminPaymentsQueryDto,
  RejectPaymentDto,
} from '../dto/payments.dto';
import { PaymentsService } from '../services/payments.service';

@ApiTags('Payments Verification (Super Admin)')
@ApiBearerAuth('access-token')
@Roles(Role.SUPER_ADMIN)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get()
  @ApiOperation({
    summary:
      'List payment submissions (paginated, filterable, PENDING oldest-first; SUPER_ADMIN only).',
  })
  findAll(@Query() query: ListAdminPaymentsQueryDto) {
    return this.paymentsService.findAllAdmin(query);
  }

  @Get(':id')
  @ApiOperation({
    summary:
      'Get full payment verification detail, flags, snapshots, and audit trail (SUPER_ADMIN only).',
  })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.paymentsService.findOneAdmin(id);
  }

  @Get(':id/receipt-url')
  @ApiOperation({
    summary:
      'Get short-lived inline signed URL for the payment receipt image (SUPER_ADMIN only).',
  })
  getReceiptUrl(@Param('id', ParseUUIDPipe) id: string) {
    return this.paymentsService.getReceiptUrl(id);
  }

  @Post(':id/approve')
  @HttpCode(HttpStatus.OK)
  @ApiConflictResponse({
    description:
      'Conflict codes: PAYMENT_ALREADY_DECIDED or active paid subscription conflict.',
  })
  @ApiOperation({
    summary:
      'Approve a pending payment and activate the subscription atomically (SUPER_ADMIN only).',
  })
  approve(
    @CurrentUser() admin: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.paymentsService.approve(admin, id);
  }

  @Post(':id/reject')
  @HttpCode(HttpStatus.OK)
  @ApiConflictResponse({
    description: 'Conflict code: PAYMENT_ALREADY_DECIDED.',
  })
  @ApiOperation({
    summary:
      'Reject a pending payment with a required reason (SUPER_ADMIN only).',
  })
  reject(
    @CurrentUser() admin: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RejectPaymentDto,
  ) {
    return this.paymentsService.reject(admin, id, dto.reason);
  }
}
