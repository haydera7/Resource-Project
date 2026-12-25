import { EventEmitter2 } from '@nestjs/event-emitter';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { Plan } from '../../plans/entities/plan.entity';
import { StudentPlanDto, StudentSubscriptionDto } from '../dto/subscriptions.dto';
import { Subscription } from '../entities/subscription.entity';
export declare class SubscriptionsService {
    private readonly dataSource;
    private readonly eventEmitter;
    private readonly plansRepository;
    private readonly subscriptionsRepository;
    constructor(dataSource: DataSource, eventEmitter: EventEmitter2, plansRepository: Repository<Plan>, subscriptionsRepository: Repository<Subscription>);
    getEffectiveSubscription(studentId: string, now?: Date, manager?: EntityManager): Promise<Subscription>;
    ensureFreeSubscription(studentId: string, manager?: EntityManager): Promise<Subscription>;
    assertCanPurchase(studentId: string, planId: string, now?: Date, manager?: EntityManager, options?: {
        allowInactivePlan?: boolean;
    }): Promise<Plan>;
    activate(input: {
        studentId: string;
        planId: string;
        durationDays?: number;
        allowInactivePlan?: boolean;
    }, externalManager?: EntityManager): Promise<Subscription>;
    listStudentPlans(): Promise<StudentPlanDto[]>;
    getStudentSubscriptionView(studentId: string): Promise<StudentSubscriptionDto>;
    private getUsageMap;
}
