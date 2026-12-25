"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var PaymentsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const event_emitter_1 = require("@nestjs/event-emitter");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const pagination_helper_1 = require("../../../common/helpers/pagination.helper");
const bank_accounts_service_1 = require("../../bank-accounts/services/bank-accounts.service");
const storage_service_interface_1 = require("../../storage/interfaces/storage-service.interface");
const subscriptions_service_1 = require("../../subscriptions/services/subscriptions.service");
const payment_event_entity_1 = require("../entities/payment-event.entity");
const payment_verification_entity_1 = require("../entities/payment-verification.entity");
const payment_entity_1 = require("../entities/payment.entity");
const payment_enums_1 = require("../enums/payment.enums");
const payment_events_1 = require("../events/payment.events");
const payment_reference_helper_1 = require("../helpers/payment-reference.helper");
const receipt_processor_service_1 = require("./receipt-processor.service");
let PaymentsService = PaymentsService_1 = class PaymentsService {
    dataSource;
    configService;
    eventEmitter;
    subscriptionsService;
    bankAccountsService;
    receiptProcessor;
    storageService;
    paymentsRepository;
    paymentEventsRepository;
    logger = new common_1.Logger(PaymentsService_1.name);
    rapidThreshold;
    rapidWindowHours;
    constructor(dataSource, configService, eventEmitter, subscriptionsService, bankAccountsService, receiptProcessor, storageService, paymentsRepository, paymentEventsRepository) {
        this.dataSource = dataSource;
        this.configService = configService;
        this.eventEmitter = eventEmitter;
        this.subscriptionsService = subscriptionsService;
        this.bankAccountsService = bankAccountsService;
        this.receiptProcessor = receiptProcessor;
        this.storageService = storageService;
        this.paymentsRepository = paymentsRepository;
        this.paymentEventsRepository = paymentEventsRepository;
        this.rapidThreshold = this.configService.getOrThrow('payments.rapidResubmissionThreshold');
        this.rapidWindowHours = this.configService.getOrThrow('payments.rapidResubmissionWindowHours');
    }
    async submit(student, dto, file, idempotencyKey) {
        const cleanIdempotencyKey = idempotencyKey?.trim() || null;
        const rawRef = dto.transactionReference?.trim() || null;
        if (!rawRef && !file) {
            throw new common_1.BadRequestException('Provide a transaction reference, a receipt image, or both');
        }
        if (cleanIdempotencyKey) {
            const existing = await this.paymentsRepository.findOne({
                where: { studentId: student.id, idempotencyKey: cleanIdempotencyKey },
            });
            if (existing) {
                return this.toSubmissionResponse(existing);
            }
        }
        const plan = await this.subscriptionsService.assertCanPurchase(student.id, dto.planId);
        const account = await this.bankAccountsService.getActiveForPayment(dto.bankAccountId);
        const existingPending = await this.paymentsRepository.findOne({
            where: { studentId: student.id, status: payment_enums_1.PaymentStatus.PENDING },
        });
        if (existingPending) {
            throw new common_1.ConflictException({
                statusCode: 409,
                code: 'PENDING_PAYMENT_EXISTS',
                message: 'You already have a pending payment awaiting verification.',
            });
        }
        const accountSnapshot = this.bankAccountsService.toSnapshot(account);
        const normalizedRef = rawRef ? (0, payment_reference_helper_1.normalizeTransactionReference)(rawRef) : null;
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
                    status: payment_enums_1.PaymentStatus.REJECTED,
                },
                order: { submittedAt: 'DESC' },
                select: { id: true, studentId: true },
            })
            : null;
        const windowStart = new Date(Date.now() - this.rapidWindowHours * 60 * 60 * 1000);
        const recentSubmissionCount = await this.paymentsRepository
            .createQueryBuilder('p')
            .where('p.studentId = :studentId', { studentId: student.id })
            .andWhere('p.submittedAt >= :windowStart', { windowStart })
            .getCount();
        const flags = (0, payment_reference_helper_1.computePaymentFlags)({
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
                const payment = manager.create(payment_entity_1.Payment, {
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
                    status: payment_enums_1.PaymentStatus.PENDING,
                    flags,
                    idempotencyKey: cleanIdempotencyKey,
                    subscriptionId: null,
                    submittedAt: now,
                    decidedAt: null,
                });
                const inserted = await manager.save(payment_entity_1.Payment, payment);
                const event = manager.create(payment_event_entity_1.PaymentEvent, {
                    paymentId: inserted.id,
                    fromStatus: null,
                    toStatus: payment_enums_1.PaymentStatus.PENDING,
                    actorId: student.id,
                    note: 'Payment submitted by student',
                });
                await manager.save(payment_event_entity_1.PaymentEvent, event);
                return inserted;
            });
            this.emitSafe(payment_events_1.PAYMENT_SUBMITTED_EVENT, new payment_events_1.PaymentSubmittedEvent(saved.id, saved.studentId, saved.planId));
            return this.toSubmissionResponse(saved);
        }
        catch (error) {
            if (error instanceof typeorm_2.QueryFailedError) {
                const pgErr = error;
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
                        throw new common_1.ConflictException({
                            statusCode: 409,
                            code: 'PENDING_PAYMENT_EXISTS',
                            message: 'You already have a pending payment awaiting verification.',
                        });
                    }
                    if (pgErr.constraint === 'uq_payments_institution_ref_active') {
                        throw new common_1.ConflictException({
                            statusCode: 409,
                            code: 'TRANSACTION_REFERENCE_USED',
                            message: 'This transaction reference has already been used for this bank or provider.',
                        });
                    }
                }
            }
            throw error;
        }
    }
    async findAllStudent(student, query) {
        const [items, total] = await this.paymentsRepository.findAndCount({
            where: { studentId: student.id },
            relations: { verification: true },
            order: { submittedAt: 'DESC' },
            skip: query.skip,
            take: query.limit,
        });
        return (0, pagination_helper_1.createPaginatedResponse)(items.map((p) => this.toStudentHistoryItem(p)), total, query);
    }
    async findOneStudent(student, id) {
        const payment = await this.paymentsRepository.findOne({
            where: { id, studentId: student.id },
            relations: { verification: true },
        });
        if (!payment) {
            throw new common_1.NotFoundException('Payment not found');
        }
        return this.toStudentHistoryItem(payment);
    }
    async findAllAdmin(query) {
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
        }
        else if (query.flagged === false) {
            qb.andWhere('jsonb_array_length(p.flags) = 0');
        }
        const term = query.search?.trim();
        if (term) {
            qb.andWhere('(student.fullName ILIKE :term OR student.email ILIKE :term OR p.transactionReference ILIKE :term)', { term: `%${term}%` });
        }
        const total = await qb.getCount();
        const items = await qb
            .orderBy(`CASE WHEN p.status = '${payment_enums_1.PaymentStatus.PENDING}' THEN 0 ELSE 1 END`, 'ASC')
            .addOrderBy(`CASE WHEN p.status = '${payment_enums_1.PaymentStatus.PENDING}' THEN p.submitted_at END`, 'ASC')
            .addOrderBy('p.submittedAt', 'DESC')
            .offset(query.skip)
            .limit(query.limit)
            .getMany();
        return (0, pagination_helper_1.createPaginatedResponse)(items.map((p) => this.toAdminListItem(p)), total, query);
    }
    async findOneAdmin(id) {
        const payment = await this.paymentsRepository.findOne({
            where: { id },
            relations: {
                student: { faculty: true, department: true },
                verification: { verifiedBy: true },
            },
        });
        if (!payment) {
            throw new common_1.NotFoundException('Payment not found');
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
            receipt: payment.receiptMimeType && payment.receiptSizeBytes !== null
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
    async getReceiptUrl(id) {
        const payment = await this.paymentsRepository.findOne({ where: { id } });
        if (!payment) {
            throw new common_1.NotFoundException('Payment not found');
        }
        if (!payment.receiptStorageKey || !payment.receiptMimeType) {
            throw new common_1.NotFoundException('No receipt image attached to this payment');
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
    async approve(admin, id) {
        const result = await this.dataSource.transaction(async (manager) => {
            const payment = await manager
                .createQueryBuilder(payment_entity_1.Payment, 'p')
                .setLock('pessimistic_write')
                .where('p.id = :id', { id })
                .getOne();
            if (!payment) {
                throw new common_1.NotFoundException('Payment not found');
            }
            if (payment.status !== payment_enums_1.PaymentStatus.PENDING) {
                throw new common_1.ConflictException({
                    statusCode: 409,
                    code: 'PAYMENT_ALREADY_DECIDED',
                    message: 'This payment has already been decided.',
                });
            }
            const now = new Date();
            const verification = manager.create(payment_verification_entity_1.PaymentVerification, {
                paymentId: payment.id,
                decision: payment_enums_1.PaymentDecision.APPROVED,
                reason: null,
                verifiedById: admin.id,
                decidedAt: now,
            });
            await manager.save(payment_verification_entity_1.PaymentVerification, verification);
            const subscription = await this.subscriptionsService.activate({
                studentId: payment.studentId,
                planId: payment.planId,
                durationDays: payment.planSnapshot.durationDays,
                allowInactivePlan: true,
            }, manager);
            await manager.update(payment_entity_1.Payment, { id: payment.id }, {
                status: payment_enums_1.PaymentStatus.APPROVED,
                subscriptionId: subscription.id,
                decidedAt: now,
            });
            const event = manager.create(payment_event_entity_1.PaymentEvent, {
                paymentId: payment.id,
                fromStatus: payment_enums_1.PaymentStatus.PENDING,
                toStatus: payment_enums_1.PaymentStatus.APPROVED,
                actorId: admin.id,
                note: 'Payment approved and subscription activated',
            });
            await manager.save(payment_event_entity_1.PaymentEvent, event);
            return {
                paymentId: payment.id,
                studentId: payment.studentId,
                planId: payment.planId,
                subscriptionId: subscription.id,
            };
        });
        this.emitSafe(payment_events_1.PAYMENT_APPROVED_EVENT, new payment_events_1.PaymentApprovedEvent(result.paymentId, result.studentId, result.planId, result.subscriptionId));
        return this.findOneAdmin(id);
    }
    async reject(admin, id, reason) {
        const cleanReason = reason.trim();
        const result = await this.dataSource.transaction(async (manager) => {
            const payment = await manager
                .createQueryBuilder(payment_entity_1.Payment, 'p')
                .setLock('pessimistic_write')
                .where('p.id = :id', { id })
                .getOne();
            if (!payment) {
                throw new common_1.NotFoundException('Payment not found');
            }
            if (payment.status !== payment_enums_1.PaymentStatus.PENDING) {
                throw new common_1.ConflictException({
                    statusCode: 409,
                    code: 'PAYMENT_ALREADY_DECIDED',
                    message: 'This payment has already been decided.',
                });
            }
            const now = new Date();
            const verification = manager.create(payment_verification_entity_1.PaymentVerification, {
                paymentId: payment.id,
                decision: payment_enums_1.PaymentDecision.REJECTED,
                reason: cleanReason,
                verifiedById: admin.id,
                decidedAt: now,
            });
            await manager.save(payment_verification_entity_1.PaymentVerification, verification);
            await manager.update(payment_entity_1.Payment, { id: payment.id }, {
                status: payment_enums_1.PaymentStatus.REJECTED,
                decidedAt: now,
            });
            const event = manager.create(payment_event_entity_1.PaymentEvent, {
                paymentId: payment.id,
                fromStatus: payment_enums_1.PaymentStatus.PENDING,
                toStatus: payment_enums_1.PaymentStatus.REJECTED,
                actorId: admin.id,
                note: cleanReason,
            });
            await manager.save(payment_event_entity_1.PaymentEvent, event);
            return {
                paymentId: payment.id,
                studentId: payment.studentId,
                reason: cleanReason,
            };
        });
        this.emitSafe(payment_events_1.PAYMENT_REJECTED_EVENT, new payment_events_1.PaymentRejectedEvent(result.paymentId, result.studentId, result.reason));
        return this.findOneAdmin(id);
    }
    emitSafe(eventName, payload) {
        try {
            this.eventEmitter.emit(eventName, payload);
        }
        catch (error) {
            this.logger.error(`Event listener error for ${eventName}: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
    toSubmissionResponse(p) {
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
    toStudentHistoryItem(p) {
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
            rejectionReason: p.verification?.decision === payment_enums_1.PaymentDecision.REJECTED
                ? p.verification.reason
                : null,
            submittedAt: p.submittedAt,
            decidedAt: p.decidedAt,
        };
    }
    toAdminListItem(p) {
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
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = PaymentsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(6, (0, common_1.Inject)(storage_service_interface_1.STORAGE_SERVICE)),
    __param(7, (0, typeorm_1.InjectRepository)(payment_entity_1.Payment)),
    __param(8, (0, typeorm_1.InjectRepository)(payment_event_entity_1.PaymentEvent)),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        config_1.ConfigService,
        event_emitter_1.EventEmitter2,
        subscriptions_service_1.SubscriptionsService,
        bank_accounts_service_1.BankAccountsService,
        receipt_processor_service_1.ReceiptProcessorService, Object, typeorm_2.Repository,
        typeorm_2.Repository])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map