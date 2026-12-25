import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiConsumes,
  ApiHeader,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { diskStorage } from 'multer';
import { Role } from '../../../common/constants/roles.enum';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import {
  ListStudentPaymentsQueryDto,
  SubmitPaymentDto,
} from '../dto/payments.dto';
import { PaymentsService } from '../services/payments.service';

const tempReceiptStorage = diskStorage({
  destination: tmpdir(),
  filename: (_req, _file, cb) => {
    cb(null, `srms-receipt-${randomUUID()}`);
  },
});

@ApiTags('Student Payments')
@ApiBearerAuth('access-token')
@Roles(Role.STUDENT)
@Controller('student/payments')
export class StudentPaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @UseInterceptors(FileInterceptor('receipt', { storage: tempReceiptStorage }))
  @ApiConsumes('multipart/form-data')
  @ApiHeader({
    name: 'Idempotency-Key',
    required: false,
    description: 'Optional key to prevent duplicate submissions on retries.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['planId', 'bankAccountId'],
      properties: {
        planId: { type: 'string', format: 'uuid' },
        bankAccountId: { type: 'string', format: 'uuid' },
        transactionReference: { type: 'string' },
        receipt: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiConflictResponse({
    description:
      'Conflict codes: PENDING_PAYMENT_EXISTS, TRANSACTION_REFERENCE_USED, or active paid subscription conflict.',
  })
  @ApiOperation({
    summary:
      'Submit a manual payment proof (transaction reference, receipt image, or both; STUDENT only).',
  })
  submit(
    @CurrentUser() student: AuthenticatedUser,
    @Body() dto: SubmitPaymentDto,
    @UploadedFile() file?: Express.Multer.File,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    return this.paymentsService.submit(student, dto, file, idempotencyKey);
  }

  @Get()
  @ApiOperation({
    summary: 'List the student own payment history (paginated, newest first).',
  })
  findAll(
    @CurrentUser() student: AuthenticatedUser,
    @Query() query: ListStudentPaymentsQueryDto,
  ) {
    return this.paymentsService.findAllStudent(student, query);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get details of the student own payment (404 otherwise).',
  })
  findOne(
    @CurrentUser() student: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.paymentsService.findOneStudent(student, id);
  }
}
