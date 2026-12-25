import { DataSource } from 'typeorm';
import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { SubscriptionsService } from '../../subscriptions/services/subscriptions.service';
import { DateRangeQueryDto, StudentsReportQueryDto, SubscriptionsReportQueryDto } from '../dto/reports.dto';
import { TimeseriesDayRow } from '../utils/report-helpers';
import { ReportsCacheService } from './reports-cache.service';
export declare class ReportsService {
    private readonly dataSource;
    private readonly cache;
    private readonly subscriptionsService;
    constructor(dataSource: DataSource, cache: ReportsCacheService, subscriptionsService: SubscriptionsService);
    private queryRows;
    getPaymentsSummary(query: DateRangeQueryDto): Promise<{
        totalSubmissions: number;
        pending: number;
        approved: number;
        rejected: number;
        totalApprovedAmount: string;
        currency: string;
        flaggedPending: number;
        oldestPendingAt: Date | null;
    }>;
    getPaymentsTimeseries(query: DateRangeQueryDto): Promise<TimeseriesDayRow[]>;
    getSystemOverview(actor: AuthenticatedUser): Promise<{
        students: {
            total: number;
            newLast30Days: number;
            byFaculty: {
                facultyId: string;
                facultyName: string;
                count: number;
            }[];
            byDepartment: {
                departmentId: string;
                departmentName: string;
                facultyId: string;
                count: number;
            }[];
        };
        admins: number;
        faculties: number;
        departments: number;
        courses: number;
        resources: {
            total: number;
            published: number;
            draft: number;
            conversionFailed: number;
            byCategory: {
                categoryId: string;
                categoryName: string;
                count: number;
            }[];
            byFileKind: {
                fileKind: string;
                count: number;
            }[];
        };
        examinations: {
            total: number;
            conversionFailed: number;
            byYear: {
                year: number;
                count: number;
            }[];
            byType: {
                type: string;
                count: number;
            }[];
        };
        subscriptions: {
            free: number;
            activePaid: number;
            expired: number;
            activePaidByPlan: {
                planId: string;
                planName: string;
                count: number;
            }[];
        };
    }>;
    getStudentsReport(query: StudentsReportQueryDto): Promise<import("../../../common/interfaces/paginated-response.interface").PaginatedResponse<Record<string, unknown>>>;
    getStudentDetailReport(studentId: string): Promise<{
        profile: Record<string, unknown>;
        subscription: import("../../subscriptions/dto/subscriptions.dto").StudentSubscriptionDto;
        payments: {
            id: string;
            plan: string;
            amount: string;
            currency: string;
            status: string;
            date: Date;
        }[];
    }>;
    getSubscriptionsReport(query: SubscriptionsReportQueryDto): Promise<import("../../../common/interfaces/paginated-response.interface").PaginatedResponse<Record<string, unknown>>>;
    getFacultyOverview(actor: AuthenticatedUser, requestedFacultyId?: string): Promise<{
        faculty: {
            id: string;
            name: string;
        };
        departmentsCount: number;
        coursesCount: number;
        resources: {
            total: number;
            published: number;
            draft: number;
            conversionFailed: number;
            byCategory: {
                categoryId: string;
                categoryName: string;
                count: number;
            }[];
            byFileKind: {
                fileKind: string;
                count: number;
            }[];
            byDepartment: {
                departmentId: string;
                departmentName: string;
                count: number;
            }[];
        };
        examinations: {
            total: number;
            conversionFailed: number;
            byYear: {
                year: number;
                count: number;
            }[];
            byType: {
                type: string;
                count: number;
            }[];
        };
        topResources: {
            id: string;
            title: string;
            department: string;
            distinctStudents: number;
            totalOpens: number;
        }[];
        topExaminations: {
            id: string;
            title: string;
            department: string;
            distinctStudents: number;
            totalOpens: number;
        }[];
    }>;
}
