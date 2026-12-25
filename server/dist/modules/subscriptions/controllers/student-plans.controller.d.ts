import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { SubscriptionsService } from '../services/subscriptions.service';
export declare class StudentPlansController {
    private readonly subscriptionsService;
    constructor(subscriptionsService: SubscriptionsService);
    listPlans(): Promise<import("../dto/subscriptions.dto").StudentPlanDto[]>;
    getMySubscription(student: AuthenticatedUser): Promise<import("../dto/subscriptions.dto").StudentSubscriptionDto>;
}
