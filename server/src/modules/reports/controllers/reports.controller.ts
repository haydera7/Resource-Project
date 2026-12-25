import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '../../../common/constants/roles.enum';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import {
  DateRangeQueryDto,
  FacultyOverviewQueryDto,
  StudentsReportQueryDto,
  SubscriptionsReportQueryDto,
} from '../dto/reports.dto';
import { ReportsService } from '../services/reports.service';

@ApiTags('Reports')
@ApiBearerAuth()
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('payments/summary')
  @Roles(Role.SUPER_ADMIN)
  @ApiOperation({
    summary: 'Payment dashboard summary (SUPER_ADMIN only)',
    description:
      'Returns total, pending, approved, rejected, flaggedPending, oldestPendingAt, and totalApprovedAmount as a decimal string. All counts and date filters are evaluated by submittedAt in Africa/Addis_Ababa.',
  })
  @ApiResponse({ status: 200, description: 'Payment summary' })
  @ApiResponse({ status: 403, description: 'Only SUPER_ADMIN allowed' })
  getPaymentsSummary(@Query() query: DateRangeQueryDto) {
    return this.reportsService.getPaymentsSummary(query);
  }

  @Get('payments/timeseries')
  @Roles(Role.SUPER_ADMIN)
  @ApiOperation({
    summary: 'Payment daily timeseries (SUPER_ADMIN only)',
    description:
      'Returns daily buckets in Africa/Addis_Ababa (submissions, approved, rejected, approvedAmount) with empty days filled with zeros. Range is limited to 366 days.',
  })
  @ApiResponse({ status: 200, description: 'Daily payment timeseries' })
  @ApiResponse({ status: 400, description: 'Invalid or >366 day range' })
  @ApiResponse({ status: 403, description: 'Only SUPER_ADMIN allowed' })
  getPaymentsTimeseries(@Query() query: DateRangeQueryDto) {
    return this.reportsService.getPaymentsTimeseries(query);
  }

  @Get('system/overview')
  @Roles(Role.SUPER_ADMIN)
  @ApiOperation({
    summary: 'System-wide overview statistics (SUPER_ADMIN only)',
    description:
      'Aggregated counts for students, admins, faculties, departments, courses, resources, examinations, and subscriptions. Cached in memory for ~30 seconds (keyed by role).',
  })
  @ApiResponse({ status: 200, description: 'System overview statistics' })
  @ApiResponse({ status: 403, description: 'Only SUPER_ADMIN allowed' })
  getSystemOverview(@CurrentUser() user: AuthenticatedUser) {
    return this.reportsService.getSystemOverview(user);
  }

  @Get('students')
  @Roles(Role.SUPER_ADMIN)
  @ApiOperation({
    summary: 'Paginated students report (SUPER_ADMIN only)',
    description:
      'Lists students with faculty, department, current plan, and subscription status. Never returns password hashes, tokens, or payment evidence.',
  })
  @ApiResponse({ status: 200, description: 'Paginated students report' })
  @ApiResponse({ status: 403, description: 'Only SUPER_ADMIN allowed' })
  getStudentsReport(@Query() query: StudentsReportQueryDto) {
    return this.reportsService.getStudentsReport(query);
  }

  @Get('students/:id')
  @Roles(Role.SUPER_ADMIN)
  @ApiOperation({
    summary: 'Single student report (SUPER_ADMIN only)',
    description:
      'Returns student profile, current subscription with usage per limit type, and payment history.',
  })
  @ApiResponse({ status: 200, description: 'Student detail report' })
  @ApiResponse({ status: 404, description: 'Student not found' })
  @ApiResponse({ status: 403, description: 'Only SUPER_ADMIN allowed' })
  getStudentDetailReport(@Param('id', ParseUUIDPipe) id: string) {
    return this.reportsService.getStudentDetailReport(id);
  }

  @Get('subscriptions')
  @Roles(Role.SUPER_ADMIN)
  @ApiOperation({
    summary: 'Paginated subscriptions report (SUPER_ADMIN only)',
  })
  @ApiResponse({ status: 200, description: 'Paginated subscriptions report' })
  @ApiResponse({ status: 403, description: 'Only SUPER_ADMIN allowed' })
  getSubscriptionsReport(@Query() query: SubscriptionsReportQueryDto) {
    return this.reportsService.getSubscriptionsReport(query);
  }

  @Get('faculty/overview')
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @ApiOperation({
    summary: 'Faculty resource & examination overview (SUPER_ADMIN and ADMIN)',
    description:
      'ADMIN is always limited to their assigned faculty (passing another facultyId returns 403; omitting it uses their own). SUPER_ADMIN must pass facultyId. Cached in memory for ~30 seconds keyed by role and faculty scope. Never returns student identities.',
  })
  @ApiResponse({ status: 200, description: 'Faculty overview statistics' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden (STUDENT or cross-faculty ADMIN request)',
  })
  getFacultyOverview(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: FacultyOverviewQueryDto,
  ) {
    return this.reportsService.getFacultyOverview(user, query.facultyId);
  }
}
