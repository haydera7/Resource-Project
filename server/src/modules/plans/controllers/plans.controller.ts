import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '../../../common/constants/roles.enum';
import { Roles } from '../../../common/decorators/roles.decorator';
import {
  CreatePlanDto,
  ListPlansQueryDto,
  ReplacePlanLimitsDto,
  UpdatePlanDto,
} from '../dto/plans.dto';
import { PlansService } from '../services/plans.service';

@ApiTags('Plans (Super Admin)')
@ApiBearerAuth('access-token')
@Roles(Role.SUPER_ADMIN)
@Controller('plans')
export class PlansController {
  constructor(private readonly plansService: PlansService) {}

  @Post()
  @ApiOperation({
    summary:
      'Create a subscription plan (SUPER_ADMIN only; missing limit types default to canAccess=false).',
  })
  create(@Body() dto: CreatePlanDto) {
    return this.plansService.create(dto);
  }

  @Get()
  @ApiOperation({
    summary:
      'List all plans with subscriber counts and limits (paginated, filterable by isActive).',
  })
  findAll(@Query() query: ListPlansQueryDto) {
    return this.plansService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get plan details with limits and subscriber count.',
  })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.plansService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary:
      'Update plan metadata (price/duration changes affect future purchases only).',
  })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdatePlanDto) {
    return this.plansService.update(id, dto);
  }

  @Put(':id/limits')
  @ApiOperation({
    summary:
      'Replace all plan limits (changes apply live to current subscribers).',
  })
  replaceLimits(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReplacePlanLimitsDto,
  ) {
    return this.plansService.replaceLimits(id, dto);
  }

  @Post(':id/activate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Activate a plan for student purchase.' })
  activate(@Param('id', ParseUUIDPipe) id: string) {
    return this.plansService.setActive(id, true);
  }

  @Post(':id/deactivate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Deactivate a plan (refused with 409 for the default Free Plan).',
  })
  deactivate(@Param('id', ParseUUIDPipe) id: string) {
    return this.plansService.setActive(id, false);
  }

  @Post(':id/make-default')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Set a zero-price active plan as the default Free Plan and migrate active free subscribers atomically.',
  })
  makeDefault(@Param('id', ParseUUIDPipe) id: string) {
    return this.plansService.makeDefault(id);
  }

  @Delete(':id')
  @ApiOperation({
    summary:
      'Delete an unused non-default plan (409 if referenced by subscriptions or payments).',
  })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.plansService.remove(id);
  }
}
