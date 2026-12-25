import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '../../../common/constants/roles.enum';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { SubscriptionsService } from '../services/subscriptions.service';

@ApiTags('Student Plans & Subscription')
@ApiBearerAuth('access-token')
@Roles(Role.STUDENT)
@Controller('student')
export class StudentPlansController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get('plans')
  @ApiOperation({
    summary:
      'List active paid subscription plans available for purchase (STUDENT only).',
  })
  listPlans() {
    return this.subscriptionsService.listStudentPlans();
  }

  @Get('subscription')
  @ApiOperation({
    summary:
      'Get the student effective subscription, remaining days, and usage per limit type (STUDENT only).',
  })
  getMySubscription(@CurrentUser() student: AuthenticatedUser) {
    return this.subscriptionsService.getStudentSubscriptionView(student.id);
  }
}
