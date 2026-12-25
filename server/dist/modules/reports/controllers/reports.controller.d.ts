import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { DateRangeQueryDto, FacultyOverviewQueryDto, StudentsReportQueryDto, SubscriptionsReportQueryDto } from '../dto/reports.dto';
import { ReportsService } from '../services/reports.service';
export declare class ReportsController {
    private readonly reportsService;
    constructor(reportsService: ReportsService);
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
    getPaymentsTimeseries(query: DateRangeQueryDto): Promise<import("../utils/report-helpers").TimeseriesDayRow[]>;
    getSystemOverview(user: AuthenticatedUser): Promise<{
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
    getStudentDetailReport(id: string): Promise<{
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
    getFacultyOverview(user: AuthenticatedUser, query: FacultyOverviewQueryDto): Promise<{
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
