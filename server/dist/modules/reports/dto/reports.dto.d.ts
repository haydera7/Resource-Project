import { UserStatus } from '../../../common/constants/user-status.enum';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { SubscriptionStatus } from '../../subscriptions/enums/subscription-status.enum';
export declare class DateRangeQueryDto {
    from?: string;
    to?: string;
}
export declare class StudentsReportQueryDto extends PaginationQueryDto {
    search?: string;
    facultyId?: string;
    departmentId?: string;
    planId?: string;
    status?: UserStatus;
    subscriptionStatus?: SubscriptionStatus;
}
export declare class SubscriptionsReportQueryDto extends PaginationQueryDto {
    status?: SubscriptionStatus;
    planId?: string;
    expiringWithinDays?: number;
}
export declare class FacultyOverviewQueryDto {
    facultyId?: string;
}
