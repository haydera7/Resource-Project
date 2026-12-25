import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, QueryFailedError, Repository } from 'typeorm';
import { createPaginatedResponse } from '../../../common/helpers/pagination.helper';
import { AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { PaginatedResponse } from '../../../common/interfaces/paginated-response.interface';
import { BankAccountsService } from '../../bank-accounts/services/bank-accounts.service';
import {
  STORAGE_SERVICE,
  type StorageService,
} from '../../storage/interfaces/storage-service.interface';
import { SubscriptionsService } from '../../subscriptions/services/subscriptions.service';
import {
  AdminPaymentDetailResponse,
  AdminPaymentListItem,
  ListAdminPaymentsQueryDto,
  ListStudentPaymentsQueryDto,
  ReceiptSignedUrlResponse,
  StudentPaymentHistoryItem,
  StudentPaymentSubmissionResponse,
  SubmitPaymentDto,
} from '../dto/payments.dto';
import { PaymentEvent } from '../entities/payment-event.entity';
import { PaymentVerification } from '../entities/payment-verification.entity';
import { Payment } from '../entities/payment.entity';
import { PaymentDecision, PaymentStatus } from '../enums/payment.enums';
import {
  PAYMENT_APPROVED_EVENT,
  PAYMENT_REJECTED_EVENT,
  PAYMENT_SUBMITTED_EVENT,
  PaymentApprovedEvent,
  PaymentRejectedEvent,
  PaymentSubmittedEvent,
} from '../events/payment.events';
import {
  computePaymentFlags,
  normalizeTransactionReference,
} from '../helpers/payment-reference.helper';
import { ReceiptProcessorService } from './receipt-processor.service';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private readonly rapidThreshold: number;
  private readonly rapidWindowHours: number;

  constructor(
    private readonly dataSource: DataSource,
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2,
    private readonly subscriptionsService: SubscriptionsService,
    private readonly bankAccountsService: BankAccountsService,
    private readonly receiptProcessor: ReceiptProcessorService,
    @Inject(STORAGE_SERVICE)
    private readonly storageService: StorageService,
    @InjectRepository(Payment)
    private readonly paymentsRepository: Repository<Payment>,
    @InjectRepository(PaymentEvent)
    private readonly paymentEventsRepository: Repository<PaymentEvent>,
  ) {
    this.rapidThreshold = this.configService.getOrThrow<number>(
      'payments.rapidResubmissionThreshold',
    );
    this.rapidWindowHours = this.configService.getOrThrow<number>(
      'payments.rapidResubmissionWindowHours',
    );
  }

  async submit(
    student: AuthenticatedUser,
    dto: SubmitPaymentDto,
    file?: Express.Multer.File,
    idempotencyKey?: string,
  ): Promise<StudentPaymentSubmissionResponse> {
    const cleanIdempotencyKey = idempotencyKey?.trim() || null;
    const rawRef = dto.transactionReference?.trim() || null;

    if (!rawRef && !file) {
      throw new BadRequestException(
        'Provide a transaction reference, a receipt image, or both',
      );
    }

    if (cleanIdempotencyKey) {
      const existing = await this.paymentsRepository.findOne({
        where: { studentId: student.id, idempotencyKey: cleanIdempotencyKey },
      });
      if (existing) {
        return this.toSubmissionResponse(existing);
      }
    }

    const plan = await this.subscriptionsService.assertCanPurchase(
      student.id,
      dto.planId,
    );
    const account = await this.bankAccountsService.getActiveForPayment(
      dto.bankAccountId,
    );

    const existingPending = await this.paymentsRepository.findOne({
      where: { studentId: student.id, status: PaymentStatus.PENDING },
    });
    if (existingPending) {
      throw new ConflictException({
        statusCode: 409,
        code: 'PENDING_PAYMENT_EXISTS',
        message: 'You already have a pending payment awaiting verification.',
      });
    }

    const accountSnapshot = this.bankAccountsService.toSnapshot(account);
    const normalizedRef = rawRef ? normalizeTransactionReference(rawRef) : null;

    const receiptResult = file
      ? await this.receiptProcessor.processAndStore(file)
      : null;

    const receiptMatch = receiptResult
      ? await this.paymentsRepository.findOne({
          where: { receiptSha256: receiptResult.sha256 },
          order: { submittedAt: 'DESC' },
          select: { id: true, studentId: true, status: true },
        })
      : null;

    const rejectedRefMatch = normalizedRef
      ? await this.paymentsRepository.findOne({
          where: {
            institutionKey: accountSnapshot.institutionKey,
            normalizedReference: normalizedRef,
            status: PaymentStatus.REJECTED,
          },
          order: { submittedAt: 'DESC' },
          select: { id: true, studentId: true },
        })
      : null;

    const windowStart = new Date(
      Date.now() - this.rapidWindowHours * 60 * 60 * 1000,
    );
    const recentSubmissionCount = await this.paymentsRepository
      .createQueryBuilder('p')
      .where('p.studentId = :studentId', { studentId: student.id })
      .andWhere('p.submittedAt >= :windowStart', { windowStart })
      .getCount();

    const flags = computePaymentFlags({
      studentId: student.id,
      receiptMatch,
      rejectedRefMatch,
      recentSubmissionCount,
      rapidThreshold: this.rapidThreshold,
      rapidWindowHours: this.rapidWindowHours,
    });

    const now = new Date();
    const expectedAmount = Number(plan.price).toFixed(2);

    try {
      const saved = await this.dataSource.transaction(async (manager) => {
        const payment = manager.create(Payment, {
          studentId: student.id,
          planId: plan.id,
          bankAccountId: account.id,
          accountSnapshot,
          planSnapshot: {
            name: plan.name,
            price: Number(plan.price),
            currency: plan.currency,
            durationDays: plan.durationDays ?? 0,
          },
          expectedAmount,
          currency: plan.currency,
          institutionKey: accountSnapshot.institutionKey,
          transactionReference: rawRef,
          normalizedReference: normalizedRef,
          receiptStorageKey: receiptResult?.storageKey ?? null,
          receiptMimeType: receiptResult?.mimeType ?? null,
          receiptSizeBytes: receiptResult?.sizeBytes ?? null,
          receiptSha256: receiptResult?.sha256 ?? null,
          status: PaymentStatus.PENDING,
          flags,
          idempotencyKey: cleanIdempotencyKey,
          subscriptionId: null,
          submittedAt: now,
          decidedAt: null,
        });

        const inserted = await manager.save(Payment, payment);

        const event = manager.create(PaymentEvent, {
          paymentId: inserted.id,
          fromStatus: null,
          toStatus: PaymentStatus.PENDING,
          actorId: student.id,
          note: 'Payment submitted by student',
        });
        await manager.save(PaymentEvent, event);

        return inserted;
      });

      this.emitSafe(
        PAYMENT_SUBMITTED_EVENT,
        new PaymentSubmittedEvent(saved.id, saved.studentId, saved.planId),
      );

      return this.toSubmissionResponse(saved);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        const pgErr = error as QueryFailedError & {
          code?: string;
          constraint?: string;
        };
        if (pgErr.code === '23505') {
          if (cleanIdempotencyKey) {
            const existing = await this.paymentsRepository.findOne({
              where: {
                studentId: student.id,
                idempotencyKey: cleanIdempotencyKey,
              },
            });
            if (existing) {
              return this.toSubmissionResponse(existing);
            }
          }
          if (pgErr.constraint === 'uq_payments_one_pending_per_student') {
            throw new ConflictException({
              statusCode: 409,
              code: 'PENDING_PAYMENT_EXISTS',
              message:
                'You already have a pending payment awaiting verification.',
            });
          }
          if (pgErr.constraint === 'uq_payments_institution_ref_active') {
            throw new ConflictException({
              statusCode: 409,
              code: 'TRANSACTION_REFERENCE_USED',
              message:
                'This transaction reference has already been used for this bank or provider.',
            });
          }
        }
      }
      throw error;
    }
  }

  async findAllStudent(
    student: AuthenticatedUser,
    query: ListStudentPaymentsQueryDto,
  ): Promise<PaginatedResponse<StudentPaymentHistoryItem>> {
    const [items, total] = await this.paymentsRepository.findAndCount({
      where: { studentId: student.id },
      relations: { verification: true },
      order: { submittedAt: 'DESC' },
      skip: query.skip,
      take: query.limit,
    });

    return createPaginatedResponse(
      items.map((p) => this.toStudentHistoryItem(p)),
      total,
      query,
    );
  }

  async findOneStudent(
    student: AuthenticatedUser,
    id: string,
  ): Promise<StudentPaymentHistoryItem> {
    const payment = await this.paymentsRepository.findOne({
      where: { id, studentId: student.id },
      relations: { verification: true },
    });
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    return this.toStudentHistoryItem(payment);
  }

  async findAllAdmin(
    query: ListAdminPaymentsQueryDto,
  ): Promise<PaginatedResponse<AdminPaymentListItem>> {
    const qb = this.paymentsRepository
      .createQueryBuilder('p')
      .innerJoinAndSelect('p.student', 'student');

    if (query.status) {
      qb.andWhere('p.status = :status', { status: query.status });
    }
    if (query.planId) {
      qb.andWhere('p.planId = :planId', { planId: query.planId });
    }
    if (query.bankAccountId) {
      qb.andWhere('p.bankAccountId = :bankAccountId', {
        bankAccountId: query.bankAccountId,
      });
    }
    if (query.fromDate) {
      qb.andWhere('p.submittedAt >= :fromDate', {
        fromDate: new Date(query.fromDate),
      });
    }
    if (query.toDate) {
      qb.andWhere('p.submittedAt <= :toDate', {
        toDate: new Date(query.toDate),
      });
    }
    if (query.flagged === true) {
      qb.andWhere('jsonb_array_length(p.flags) > 0');
    } else if (query.flagged === false) {
      qb.andWhere('jsonb_array_length(p.flags) = 0');
    }

    const term = query.search?.trim();
    if (term) {
      qb.andWhere(
        '(student.fullName ILIKE :term OR student.email ILIKE :term OR p.transactionReference ILIKE :term)',
        { term: `%${term}%` },
      );
    }

    const total = await qb.getCount();

    const items = await qb
      .orderBy(
        `CASE WHEN p.status = '${PaymentStatus.PENDING}' THEN 0 ELSE 1 END`,
        'ASC',
      )
      .addOrderBy(
        `CASE WHEN p.status = '${PaymentStatus.PENDING}' THEN p.submitted_at END`,
        'ASC',
      )
      .addOrderBy('p.submittedAt', 'DESC')
      .offset(query.skip)
      .limit(query.limit)
      .getMany();

    return createPaginatedResponse(
      items.map((p) => this.toAdminListItem(p)),
      total,
      query,
    );
  }

  async findOneAdmin(id: string): Promise<AdminPaymentDetailResponse> {
    const payment = await this.paymentsRepository.findOne({
      where: { id },
      relations: {
        student: { faculty: true, department: true },
        verification: { verifiedBy: true },
      },
    });
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    const events = await this.paymentEventsRepository.find({
      where: { paymentId: payment.id },
      order: { createdAt: 'ASC' },
    });

    const otherPayments = await this.paymentsRepository
      .createQueryBuilder('p')
      .select(['p.id', 'p.status', 'p.submittedAt'])
      .where('p.studentId = :studentId', { studentId: payment.studentId })
      .andWhere('p.id != :id', { id: payment.id })
      .orderBy('p.submittedAt', 'DESC')
      .take(10)
      .getMany();

    return {
      id: payment.id,
      student: {
        id: payment.student.id,
        fullName: payment.student.fullName,
        email: payment.student.email,
        facultyName: payment.student.faculty?.name ?? null,
        departmentName: payment.student.department?.name ?? null,
      },
      planId: payment.planId,
      planSnapshot: payment.planSnapshot,
      expectedAmount: Number(payment.expectedAmount),
      currency: payment.currency,
      bankAccountId: payment.bankAccountId,
      accountSnapshot: payment.accountSnapshot,
      transactionReference: payment.transactionReference,
      receipt:
        payment.receiptMimeType && payment.receiptSizeBytes !== null
          ? {
              mimeType: payment.receiptMimeType,
              sizeBytes: Number(payment.receiptSizeBytes),
            }
          : null,
      status: payment.status,
      flags: payment.flags ?? [],
      subscriptionId: payment.subscriptionId,
      submittedAt: payment.submittedAt,
      decidedAt: payment.decidedAt,
      verification: payment.verification
        ? {
            id: payment.verification.id,
            decision: payment.verification.decision,
            reason: payment.verification.reason,
            verifiedById: payment.verification.verifiedById,
            verifiedByName: payment.verification.verifiedBy?.fullName ?? null,
            decidedAt: payment.verification.decidedAt,
          }
        : null,
      events: events.map((e) => ({
        id: e.id,
        fromStatus: e.fromStatus,
        toStatus: e.toStatus,
        actorId: e.actorId,
        note: e.note,
        createdAt: e.createdAt,
      })),
      otherPayments: otherPayments.map((op) => ({
        id: op.id,
        status: op.status,
        submittedAt: op.submittedAt,
      })),
    };
  }

  async getReceiptUrl(id: string): Promise<ReceiptSignedUrlResponse> {
    const payment = await this.paymentsRepository.findOne({ where: { id } });
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    if (!payment.receiptStorageKey || !payment.receiptMimeType) {
      throw new NotFoundException('No receipt image attached to this payment');
    }

    const signed = await this.storageService.createSignedGetUrl({
      key: payment.receiptStorageKey,
      contentType: payment.receiptMimeType,
      contentDisposition: 'inline',
    });

    return {
      url: signed.url,
      expiresAt: signed.expiresAt,
      mimeType: payment.receiptMimeType,
    };
  }

  async approve(
    admin: AuthenticatedUser,
    id: string,
  ): Promise<AdminPaymentDetailResponse> {
    const result = await this.dataSource.transaction(async (manager) => {
      const payment = await manager
        .createQueryBuilder(Payment, 'p')
        .setLock('pessimistic_write')
        .where('p.id = :id', { id })
        .getOne();

      if (!payment) {
        throw new NotFoundException('Payment not found');
      }
      if (payment.status !== PaymentStatus.PENDING) {
        throw new ConflictException({
          statusCode: 409,
          code: 'PAYMENT_ALREADY_DECIDED',
          message: 'This payment has already been decided.',
        });
      }

      const now = new Date();

      const verification = manager.create(PaymentVerification, {
        paymentId: payment.id,
        decision: PaymentDecision.APPROVED,
        reason: null,
        verifiedById: admin.id,
        decidedAt: now,
      });
      await manager.save(PaymentVerification, verification);

      const subscription = await this.subscriptionsService.activate(
        {
          studentId: payment.studentId,
          planId: payment.planId,
          durationDays: payment.planSnapshot.durationDays,
          allowInactivePlan: true,
        },
        manager,
      );

      await manager.update(
        Payment,
        { id: payment.id },
        {
          status: PaymentStatus.APPROVED,
          subscriptionId: subscription.id,
          decidedAt: now,
        },
      );

      const event = manager.create(PaymentEvent, {
        paymentId: payment.id,
        fromStatus: PaymentStatus.PENDING,
        toStatus: PaymentStatus.APPROVED,
        actorId: admin.id,
        note: 'Payment approved and subscription activated',
      });
      await manager.save(PaymentEvent, event);

      return {
        paymentId: payment.id,
        studentId: payment.studentId,
        planId: payment.planId,
        subscriptionId: subscription.id,
      };
    });

    this.emitSafe(
      PAYMENT_APPROVED_EVENT,
      new PaymentApprovedEvent(
        result.paymentId,
        result.studentId,
        result.planId,
        result.subscriptionId,
      ),
    );

    return this.findOneAdmin(id);
  }

  async reject(
    admin: AuthenticatedUser,
    id: string,
    reason: string,
  ): Promise<AdminPaymentDetailResponse> {
    const cleanReason = reason.trim();
    const result = await this.dataSource.transaction(async (manager) => {
      const payment = await manager
        .createQueryBuilder(Payment, 'p')
        .setLock('pessimistic_write')
        .where('p.id = :id', { id })
        .getOne();

      if (!payment) {
        throw new NotFoundException('Payment not found');
      }
      if (payment.status !== PaymentStatus.PENDING) {
        throw new ConflictException({
          statusCode: 409,
          code: 'PAYMENT_ALREADY_DECIDED',
          message: 'This payment has already been decided.',
        });
      }

      const now = new Date();

      const verification = manager.create(PaymentVerification, {
        paymentId: payment.id,
        decision: PaymentDecision.REJECTED,
        reason: cleanReason,
        verifiedById: admin.id,
        decidedAt: now,
      });
      await manager.save(PaymentVerification, verification);

      await manager.update(
        Payment,
        { id: payment.id },
        {
          status: PaymentStatus.REJECTED,
          decidedAt: now,
        },
      );

      const event = manager.create(PaymentEvent, {
        paymentId: payment.id,
        fromStatus: PaymentStatus.PENDING,
        toStatus: PaymentStatus.REJECTED,
        actorId: admin.id,
        note: cleanReason,
      });
      await manager.save(PaymentEvent, event);

      return {
        paymentId: payment.id,
        studentId: payment.studentId,
        reason: cleanReason,
      };
    });

    this.emitSafe(
      PAYMENT_REJECTED_EVENT,
      new PaymentRejectedEvent(
        result.paymentId,
        result.studentId,
        result.reason,
      ),
    );

    return this.findOneAdmin(id);
  }

  private emitSafe(eventName: string, payload: unknown): void {
    try {
      this.eventEmitter.emit(eventName, payload);
    } catch (error) {
      this.logger.error(
        `Event listener error for ${eventName}: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  private toSubmissionResponse(p: Payment): StudentPaymentSubmissionResponse {
    return {
      id: p.id,
      status: p.status,
      expectedAmount: Number(p.expectedAmount),
      currency: p.currency,
      planName: p.planSnapshot.name,
      bankName: p.accountSnapshot.bankName,
      submittedAt: p.submittedAt,
    };
  }

  private toStudentHistoryItem(p: Payment): StudentPaymentHistoryItem {
    return {
      id: p.id,
      planName: p.planSnapshot.name,
      expectedAmount: Number(p.expectedAmount),
      currency: p.currency,
      bankName: p.accountSnapshot.bankName,
      accountNumber: p.accountSnapshot.accountNumber,
      transactionReference: p.transactionReference,
      hasReceipt: Boolean(p.receiptStorageKey),
      status: p.status,
      rejectionReason:
        p.verification?.decision === PaymentDecision.REJECTED
          ? p.verification.reason
          : null,
      submittedAt: p.submittedAt,
      decidedAt: p.decidedAt,
    };
  }

  private toAdminListItem(p: Payment): AdminPaymentListItem {
    return {
      id: p.id,
      student: {
        id: p.student.id,
        fullName: p.student.fullName,
        email: p.student.email,
      },
      planName: p.planSnapshot.name,
      expectedAmount: Number(p.expectedAmount),
      currency: p.currency,
      bankName: p.accountSnapshot.bankName,
      transactionReference: p.transactionReference,
      hasReceipt: Boolean(p.receiptStorageKey),
      flags: p.flags ?? [],
      status: p.status,
      submittedAt: p.submittedAt,
      decidedAt: p.decidedAt,
    };
  }
}
