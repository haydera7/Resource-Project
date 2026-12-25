import { StudentRegisteredEvent } from '../../auth/events/student-registered.event';
import { SubscriptionsService } from '../services/subscriptions.service';
export declare class StudentRegisteredListener {
    private readonly subscriptionsService;
    private readonly logger;
    constructor(subscriptionsService: SubscriptionsService);
    handleStudentRegistered(event: StudentRegisteredEvent): Promise<void>;
}
