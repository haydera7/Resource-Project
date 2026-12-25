import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { Role } from '../../../common/constants/roles.enum';
import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import {
  RegisterDeviceDto,
  UnregisterDeviceDto,
} from '../dto/notifications.dto';
import { DevicesService } from '../services/devices.service';

@ApiTags('Student Devices')
@ApiBearerAuth()
@Roles(Role.STUDENT)
@Throttle({ default: { limit: 20, ttl: 60000 } })
@Controller('student/devices')
export class StudentDevicesController {
  constructor(private readonly devicesService: DevicesService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Register or refresh an FCM device token (STUDENT only)',
    description:
      'Upserts the FCM token for the authenticated student and refreshes lastSeenAt. If the token was previously registered by another user, it is reassigned to the current user.',
  })
  @ApiResponse({ status: 200, description: 'Device token registered' })
  @ApiResponse({ status: 403, description: 'Only STUDENT accounts allowed' })
  async register(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: RegisterDeviceDto,
  ) {
    const device = await this.devicesService.registerDevice(
      user.id,
      dto.token,
      dto.platform,
    );
    return {
      id: device.id,
      platform: device.platform,
      lastSeenAt: device.lastSeenAt,
    };
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Unregister an FCM device token on logout (STUDENT only)',
    description:
      'Revokes the token for the current student. Silently succeeds if the token is unknown.',
  })
  @ApiResponse({ status: 204, description: 'Device token unregistered' })
  @ApiResponse({ status: 403, description: 'Only STUDENT accounts allowed' })
  async unregister(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UnregisterDeviceDto,
  ): Promise<void> {
    await this.devicesService.unregisterDevice(user.id, dto.token);
  }
}
