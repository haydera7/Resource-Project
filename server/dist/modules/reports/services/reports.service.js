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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const roles_enum_1 = require("../../../common/constants/roles.enum");
const pagination_helper_1 = require("../../../common/helpers/pagination.helper");
const subscriptions_service_1 = require("../../subscriptions/services/subscriptions.service");
const report_helpers_1 = require("../utils/report-helpers");
const reports_cache_service_1 = require("./reports-cache.service");
let ReportsService = class ReportsService {
    dataSource;
    cache;
    subscriptionsService;
    constructor(dataSource, cache, subscriptionsService) {
        this.dataSource = dataSource;
        this.cache = cache;
        this.subscriptionsService = subscriptionsService;
    }
    queryRows(sql, params) {
        return this.dataSource.query(sql, params);
    }
    async getPaymentsSummary(query) {
        const { fromUtc, toUtc } = (0, report_helpers_1.resolveOptionalAddisRange)(query.from, query.to);
        const conditions = [];
        const params = [];
        if (fromUtc) {
            params.push(fromUtc);
            conditions.push(`submitted_at >= $${params.length}`);
        }
        if (toUtc) {
            params.push(toUtc);
            conditions.push(`submitted_at <= $${params.length}`);
        }
        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
        const rows = await this.queryRows(`
      SELECT
        COUNT(*)::int AS "totalSubmissions",
        COUNT(*) FILTER (WHERE status = 'PENDING')::int AS "pending",
        COUNT(*) FILTER (WHERE status = 'APPROVED')::int AS "approved",
        COUNT(*) FILTER (WHERE status = 'REJECTED')::int AS "rejected",
        COALESCE(SUM(expected_amount) FILTER (WHERE status = 'APPROVED'), 0)::numeric(14,2)::text AS "totalApprovedAmount",
        COUNT(*) FILTER (WHERE status = 'PENDING' AND jsonb_array_length(flags) > 0)::int AS "flaggedPending",
        MIN(submitted_at) FILTER (WHERE status = 'PENDING') AS "oldestPendingAt"
      FROM payments
      ${whereClause}
      `, params);
        const row = rows[0];
        return {
            totalSubmissions: row?.totalSubmissions ?? 0,
            pending: row?.pending ?? 0,
            approved: row?.approved ?? 0,
            rejected: row?.rejected ?? 0,
            totalApprovedAmount: row?.totalApprovedAmount ?? '0.00',
            currency: 'ETB',
            flaggedPending: row?.flaggedPending ?? 0,
            oldestPendingAt: row?.oldestPendingAt ?? null,
        };
    }
    async getPaymentsTimeseries(query) {
        const { fromDateKey, toDateKey, fromUtc, toUtc } = (0, report_helpers_1.resolveBoundedTimeseriesRange)(query.from, query.to, 366);
        const rows = await this.queryRows(`
      SELECT
        TO_CHAR(submitted_at AT TIME ZONE $1, 'YYYY-MM-DD') AS "date",
        COUNT(*)::int AS "submissions",
        COUNT(*) FILTER (WHERE status = 'APPROVED')::int AS "approved",
        COUNT(*) FILTER (WHERE status = 'REJECTED')::int AS "rejected",
        COALESCE(SUM(expected_amount) FILTER (WHERE status = 'APPROVED'), 0)::numeric(14,2)::text AS "approvedAmount"
      FROM payments
      WHERE submitted_at >= $2 AND submitted_at <= $3
      GROUP BY 1
      ORDER BY 1 ASC
      `, [report_helpers_1.ADDIS_TIMEZONE, fromUtc, toUtc]);
        return (0, report_helpers_1.fillTimeseriesDays)(fromDateKey, toDateKey, rows);
    }
    async getSystemOverview(actor) {
        const cacheKey = `system-overview:${actor.role}`;
        return this.cache.getOrSet(cacheKey, async () => {
            const [userCountsRows, studentsByFaculty, studentsByDepartment, academicCountsRows, resourceCountsRows, resourcesByCategory, resourcesByFileKind, examCountsRows, examsByYear, examsByType, subCountsRows, activePaidByPlan,] = await Promise.all([
                this.queryRows(`
          SELECT
            COUNT(*) FILTER (WHERE role = 'STUDENT')::int AS "totalStudents",
            COUNT(*) FILTER (WHERE role = 'STUDENT' AND created_at >= NOW() - INTERVAL '30 days')::int AS "newStudentsLast30Days",
            COUNT(*) FILTER (WHERE role = 'ADMIN')::int AS "admins"
          FROM users
          WHERE deleted_at IS NULL
        `),
                this.queryRows(`
          SELECT
            f.id AS "facultyId",
            f.name AS "facultyName",
            COUNT(u.id)::int AS "count"
          FROM faculties f
          LEFT JOIN users u
            ON u.faculty_id = f.id AND u.role = 'STUDENT' AND u.deleted_at IS NULL
          GROUP BY f.id, f.name
          ORDER BY f.name ASC
        `),
                this.queryRows(`
          SELECT
            d.id AS "departmentId",
            d.name AS "departmentName",
            d.faculty_id AS "facultyId",
            COUNT(u.id)::int AS "count"
          FROM departments d
          LEFT JOIN users u
            ON u.department_id = d.id AND u.role = 'STUDENT' AND u.deleted_at IS NULL
          GROUP BY d.id, d.name, d.faculty_id
          ORDER BY d.name ASC
        `),
                this.queryRows(`
          SELECT
            (SELECT COUNT(*)::int FROM faculties) AS "faculties",
            (SELECT COUNT(*)::int FROM departments) AS "departments",
            (SELECT COUNT(*)::int FROM courses) AS "courses"
        `),
                this.queryRows(`
          SELECT
            COUNT(*)::int AS "total",
            COUNT(*) FILTER (WHERE status = 'PUBLISHED')::int AS "published",
            COUNT(*) FILTER (WHERE status = 'DRAFT')::int AS "draft",
            COUNT(*) FILTER (WHERE conversion_status = 'FAILED')::int AS "conversionFailed"
          FROM resources
          WHERE deleted_at IS NULL
        `),
                this.queryRows(`
          SELECT
            c.id AS "categoryId",
            c.name AS "categoryName",
            COUNT(r.id)::int AS "count"
          FROM categories c
          LEFT JOIN resources r
            ON r.category_id = c.id AND r.deleted_at IS NULL
          GROUP BY c.id, c.name
          ORDER BY c.name ASC
        `),
                this.queryRows(`
          SELECT
            file_kind AS "fileKind",
            COUNT(*)::int AS "count"
          FROM resources
          WHERE deleted_at IS NULL
          GROUP BY file_kind
          ORDER BY file_kind ASC
        `),
                this.queryRows(`
          SELECT
            COUNT(*)::int AS "total",
            COUNT(*) FILTER (WHERE conversion_status = 'FAILED')::int AS "conversionFailed"
          FROM examinations
          WHERE deleted_at IS NULL
        `),
                this.queryRows(`
          SELECT
            year,
            COUNT(*)::int AS "count"
          FROM examinations
          WHERE deleted_at IS NULL
          GROUP BY year
          ORDER BY year DESC
        `),
                this.queryRows(`
          SELECT
            type,
            COUNT(*)::int AS "count"
          FROM examinations
          WHERE deleted_at IS NULL
          GROUP BY type
          ORDER BY type ASC
        `),
                this.queryRows(`
          SELECT
            COUNT(*) FILTER (
              WHERE s.status = 'ACTIVE' AND p.is_default = true
            )::int AS "free",
            COUNT(*) FILTER (
              WHERE s.status = 'ACTIVE' AND p.is_default = false AND s.expires_at > NOW()
            )::int AS "activePaid",
            COUNT(*) FILTER (
              WHERE s.status = 'EXPIRED' OR (s.status = 'ACTIVE' AND p.is_default = false AND s.expires_at <= NOW())
            )::int AS "expired"
          FROM subscriptions s
          INNER JOIN plans p ON p.id = s.plan_id
        `),
                this.queryRows(`
          SELECT
            p.id AS "planId",
            p.name AS "planName",
            COUNT(s.id)::int AS "count"
          FROM plans p
          LEFT JOIN subscriptions s
            ON s.plan_id = p.id
            AND s.status = 'ACTIVE'
            AND p.is_default = false
            AND s.expires_at > NOW()
          WHERE p.is_default = false
          GROUP BY p.id, p.name
          ORDER BY p.name ASC
        `),
            ]);
            const userCounts = userCountsRows[0];
            const academicCounts = academicCountsRows[0];
            const resourceCounts = resourceCountsRows[0];
            const examCounts = examCountsRows[0];
            const subCounts = subCountsRows[0];
            return {
                students: {
                    total: userCounts?.totalStudents ?? 0,
                    newLast30Days: userCounts?.newStudentsLast30Days ?? 0,
                    byFaculty: studentsByFaculty,
                    byDepartment: studentsByDepartment,
                },
                admins: userCounts?.admins ?? 0,
                faculties: academicCounts?.faculties ?? 0,
                departments: academicCounts?.departments ?? 0,
                courses: academicCounts?.courses ?? 0,
                resources: {
                    total: resourceCounts?.total ?? 0,
                    published: resourceCounts?.published ?? 0,
                    draft: resourceCounts?.draft ?? 0,
                    conversionFailed: resourceCounts?.conversionFailed ?? 0,
                    byCategory: resourcesByCategory,
                    byFileKind: resourcesByFileKind,
                },
                examinations: {
                    total: examCounts?.total ?? 0,
                    conversionFailed: examCounts?.conversionFailed ?? 0,
                    byYear: examsByYear,
                    byType: examsByType,
                },
                subscriptions: {
                    free: subCounts?.free ?? 0,
                    activePaid: subCounts?.activePaid ?? 0,
                    expired: subCounts?.expired ?? 0,
                    activePaidByPlan,
                },
            };
        });
    }
    async getStudentsReport(query) {
        const conditions = [`u.role = 'STUDENT'`, `u.deleted_at IS NULL`];
        const params = [];
        if (query.search?.trim()) {
            params.push(`%${query.search.trim()}%`);
            conditions.push(`(u.full_name ILIKE $${params.length} OR u.email ILIKE $${params.length})`);
        }
        if (query.facultyId) {
            params.push(query.facultyId);
            conditions.push(`u.faculty_id = $${params.length}`);
        }
        if (query.departmentId) {
            params.push(query.departmentId);
            conditions.push(`u.department_id = $${params.length}`);
        }
        if (query.status) {
            params.push(query.status);
            conditions.push(`u.status = $${params.length}`);
        }
        if (query.planId) {
            params.push(query.planId);
            conditions.push(`sub."planId" = $${params.length}`);
        }
        if (query.subscriptionStatus) {
            params.push(query.subscriptionStatus);
            conditions.push(`sub."subscriptionStatus" = $${params.length}`);
        }
        const whereSql = `WHERE ${conditions.join(' AND ')}`;
        const lateralJoin = `
      LEFT JOIN LATERAL (
        SELECT
          s.plan_id AS "planId",
          p.name AS "planName",
          CASE
            WHEN s.status = 'ACTIVE' AND p.is_default = false AND s.expires_at <= NOW() THEN 'EXPIRED'
            ELSE s.status::text
          END AS "subscriptionStatus",
          s.expires_at AS "expiresAt"
        FROM subscriptions s
        INNER JOIN plans p ON p.id = s.plan_id
        WHERE s.student_id = u.id
        ORDER BY
          CASE
            WHEN s.status = 'ACTIVE' AND p.is_default = false AND s.expires_at > NOW() THEN 0
            WHEN s.status = 'ACTIVE' AND p.is_default = true THEN 1
            ELSE 2
          END ASC,
          s.created_at DESC
        LIMIT 1
      ) sub ON true
    `;
        const countRows = await this.queryRows(`
      SELECT COUNT(*)::int AS "total"
      FROM users u
      ${lateralJoin}
      ${whereSql}
      `, params);
        const total = countRows[0]?.total ?? 0;
        const dataParams = [...params, query.limit, query.skip];
        const rows = await this.queryRows(`
      SELECT
        u.id,
        u.full_name AS "fullName",
        u.email,
        u.status,
        CASE WHEN f.id IS NOT NULL THEN jsonb_build_object('id', f.id, 'name', f.name) ELSE NULL END AS "faculty",
        CASE WHEN d.id IS NOT NULL THEN jsonb_build_object('id', d.id, 'name', d.name) ELSE NULL END AS "department",
        sub."planName" AS "currentPlanName",
        sub."subscriptionStatus" AS "subscriptionStatus",
        sub."expiresAt" AS "subscriptionExpiresAt",
        u.created_at AS "registeredAt"
      FROM users u
      LEFT JOIN faculties f ON f.id = u.faculty_id
      LEFT JOIN departments d ON d.id = u.department_id
      ${lateralJoin}
      ${whereSql}
      ORDER BY u.created_at DESC
      LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}
      `, dataParams);
        return (0, pagination_helper_1.createPaginatedResponse)(rows, total, query);
    }
    async getStudentDetailReport(studentId) {
        const profileRows = await this.queryRows(`
      SELECT
        u.id,
        u.full_name AS "fullName",
        u.email,
        u.phone,
        u.status,
        CASE WHEN f.id IS NOT NULL THEN jsonb_build_object('id', f.id, 'name', f.name) ELSE NULL END AS "faculty",
        CASE WHEN d.id IS NOT NULL THEN jsonb_build_object('id', d.id, 'name', d.name) ELSE NULL END AS "department",
        u.created_at AS "registeredAt"
      FROM users u
      LEFT JOIN faculties f ON f.id = u.faculty_id
      LEFT JOIN departments d ON d.id = u.department_id
      WHERE u.id = $1 AND u.role = 'STUDENT' AND u.deleted_at IS NULL
      `, [studentId]);
        if (profileRows.length === 0) {
            throw new common_1.NotFoundException('Student not found');
        }
        const [subscription, payments] = await Promise.all([
            this.subscriptionsService.getStudentSubscriptionView(studentId),
            this.queryRows(`
        SELECT
          id,
          plan_snapshot->>'name' AS "plan",
          expected_amount::text AS "amount",
          currency,
          status,
          submitted_at AS "date"
        FROM payments
        WHERE student_id = $1
        ORDER BY submitted_at DESC
        `, [studentId]),
        ]);
        return {
            profile: profileRows[0],
            subscription,
            payments,
        };
    }
    async getSubscriptionsReport(query) {
        const conditions = [`u.deleted_at IS NULL`];
        const params = [];
        if (query.status) {
            params.push(query.status);
            conditions.push(`s.status = $${params.length}`);
        }
        if (query.planId) {
            params.push(query.planId);
            conditions.push(`s.plan_id = $${params.length}`);
        }
        if (query.expiringWithinDays !== undefined) {
            params.push(query.expiringWithinDays);
            conditions.push(`s.status = 'ACTIVE' AND s.expires_at IS NOT NULL AND s.expires_at > NOW() AND s.expires_at <= NOW() + ($${params.length} || ' days')::interval`);
        }
        const whereSql = `WHERE ${conditions.join(' AND ')}`;
        const countRows = await this.queryRows(`
      SELECT COUNT(*)::int AS "total"
      FROM subscriptions s
      INNER JOIN users u ON u.id = s.student_id
      ${whereSql}
      `, params);
        const total = countRows[0]?.total ?? 0;
        const dataParams = [...params, query.limit, query.skip];
        const rows = await this.queryRows(`
      SELECT
        s.id,
        jsonb_build_object('id', u.id, 'fullName', u.full_name, 'email', u.email) AS "student",
        jsonb_build_object('id', p.id, 'name', p.name, 'isDefault', p.is_default) AS "plan",
        s.status,
        s.starts_at AS "startsAt",
        s.expires_at AS "expiresAt"
      FROM subscriptions s
      INNER JOIN users u ON u.id = s.student_id
      INNER JOIN plans p ON p.id = s.plan_id
      ${whereSql}
      ORDER BY s.created_at DESC
      LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}
      `, dataParams);
        return (0, pagination_helper_1.createPaginatedResponse)(rows, total, query);
    }
    async getFacultyOverview(actor, requestedFacultyId) {
        let effectiveFacultyId;
        if (actor.role === roles_enum_1.Role.ADMIN) {
            if (!actor.facultyId) {
                throw new common_1.ForbiddenException('Admin account has no assigned faculty');
            }
            if (requestedFacultyId && requestedFacultyId !== actor.facultyId) {
                throw new common_1.ForbiddenException('You can only view reports for your assigned faculty');
            }
            effectiveFacultyId = actor.facultyId;
        }
        else {
            if (!requestedFacultyId) {
                throw new common_1.BadRequestException('facultyId query parameter is required for SUPER_ADMIN');
            }
            effectiveFacultyId = requestedFacultyId;
        }
        const cacheKey = `faculty-overview:${actor.role}:${effectiveFacultyId}`;
        return this.cache.getOrSet(cacheKey, async () => {
            const facultyRows = await this.queryRows(`SELECT id, name FROM faculties WHERE id = $1`, [effectiveFacultyId]);
            if (facultyRows.length === 0) {
                throw new common_1.NotFoundException('Faculty not found');
            }
            const [structureCounts, resourceCounts, resourcesByCategory, resourcesByFileKind, resourcesByDepartment, examCounts, examsByYear, examsByType, topResources, topExaminations,] = await Promise.all([
                this.queryRows(`
          SELECT
            (SELECT COUNT(*)::int FROM departments WHERE faculty_id = $1) AS "departments",
            (SELECT COUNT(*)::int FROM courses c INNER JOIN departments d ON d.id = c.department_id WHERE d.faculty_id = $1) AS "courses"
          `, [effectiveFacultyId]),
                this.queryRows(`
          SELECT
            COUNT(*)::int AS "total",
            COUNT(*) FILTER (WHERE status = 'PUBLISHED')::int AS "published",
            COUNT(*) FILTER (WHERE status = 'DRAFT')::int AS "draft",
            COUNT(*) FILTER (WHERE conversion_status = 'FAILED')::int AS "conversionFailed"
          FROM resources
          WHERE faculty_id = $1 AND deleted_at IS NULL
          `, [effectiveFacultyId]),
                this.queryRows(`
          SELECT
            c.id AS "categoryId",
            c.name AS "categoryName",
            COUNT(r.id)::int AS "count"
          FROM categories c
          LEFT JOIN resources r
            ON r.category_id = c.id AND r.faculty_id = $1 AND r.deleted_at IS NULL
          GROUP BY c.id, c.name
          ORDER BY c.name ASC
          `, [effectiveFacultyId]),
                this.queryRows(`
          SELECT
            file_kind AS "fileKind",
            COUNT(*)::int AS "count"
          FROM resources
          WHERE faculty_id = $1 AND deleted_at IS NULL
          GROUP BY file_kind
          ORDER BY file_kind ASC
          `, [effectiveFacultyId]),
                this.queryRows(`
          SELECT
            d.id AS "departmentId",
            d.name AS "departmentName",
            COUNT(r.id)::int AS "count"
          FROM departments d
          LEFT JOIN resources r
            ON r.department_id = d.id AND r.deleted_at IS NULL
          WHERE d.faculty_id = $1
          GROUP BY d.id, d.name
          ORDER BY d.name ASC
          `, [effectiveFacultyId]),
                this.queryRows(`
          SELECT
            COUNT(*)::int AS "total",
            COUNT(*) FILTER (WHERE conversion_status = 'FAILED')::int AS "conversionFailed"
          FROM examinations
          WHERE faculty_id = $1 AND deleted_at IS NULL
          `, [effectiveFacultyId]),
                this.queryRows(`
          SELECT
            year,
            COUNT(*)::int AS "count"
          FROM examinations
          WHERE faculty_id = $1 AND deleted_at IS NULL
          GROUP BY year
          ORDER BY year DESC
          `, [effectiveFacultyId]),
                this.queryRows(`
          SELECT
            type,
            COUNT(*)::int AS "count"
          FROM examinations
          WHERE faculty_id = $1 AND deleted_at IS NULL
          GROUP BY type
          ORDER BY type ASC
          `, [effectiveFacultyId]),
                this.queryRows(`
          SELECT
            r.id,
            r.title,
            d.name AS "department",
            COUNT(DISTINCT ra.student_id)::int AS "distinctStudents",
            COALESCE(SUM(ra.access_count), 0)::int AS "totalOpens"
          FROM resources r
          INNER JOIN departments d ON d.id = r.department_id
          INNER JOIN resource_accesses ra ON ra.resource_id = r.id
          WHERE r.faculty_id = $1 AND r.deleted_at IS NULL
          GROUP BY r.id, r.title, d.name
          ORDER BY "totalOpens" DESC, "distinctStudents" DESC
          LIMIT 10
          `, [effectiveFacultyId]),
                this.queryRows(`
          SELECT
            e.id,
            e.title,
            d.name AS "department",
            COUNT(DISTINCT ea.student_id)::int AS "distinctStudents",
            COALESCE(SUM(ea.access_count), 0)::int AS "totalOpens"
          FROM examinations e
          INNER JOIN departments d ON d.id = e.department_id
          INNER JOIN examination_accesses ea ON ea.examination_id = e.id
          WHERE e.faculty_id = $1 AND e.deleted_at IS NULL
          GROUP BY e.id, e.title, d.name
          ORDER BY "totalOpens" DESC, "distinctStudents" DESC
          LIMIT 10
          `, [effectiveFacultyId]),
            ]);
            return {
                faculty: facultyRows[0],
                departmentsCount: structureCounts[0]?.departments ?? 0,
                coursesCount: structureCounts[0]?.courses ?? 0,
                resources: {
                    total: resourceCounts[0]?.total ?? 0,
                    published: resourceCounts[0]?.published ?? 0,
                    draft: resourceCounts[0]?.draft ?? 0,
                    conversionFailed: resourceCounts[0]?.conversionFailed ?? 0,
                    byCategory: resourcesByCategory,
                    byFileKind: resourcesByFileKind,
                    byDepartment: resourcesByDepartment,
                },
                examinations: {
                    total: examCounts[0]?.total ?? 0,
                    conversionFailed: examCounts[0]?.conversionFailed ?? 0,
                    byYear: examsByYear,
                    byType: examsByType,
                },
                topResources,
                topExaminations,
            };
        });
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeorm_1.DataSource,
        reports_cache_service_1.ReportsCacheService,
        subscriptions_service_1.SubscriptionsService])
], ReportsService);
//# sourceMappingURL=reports.service.js.map