import { type AuthenticatedUser } from '../../../common/interfaces/authenticated-user.interface';
import { RegisterDeviceDto, UnregisterDeviceDto } from '../dto/notifications.dto';
import { DevicesService } from '../services/devices.service';
export declare class StudentDevicesController {
    private readonly devicesService;
    constructor(devicesService: DevicesService);
    register(user: AuthenticatedUser, dto: RegisterDeviceDto): Promise<{
        id: string;
        platform: import("../enums/notification.enums").DevicePlatform;
        lastSeenAt: Date;
    }>;
    unregister(user: AuthenticatedUser, dto: UnregisterDeviceDto): Promise<void>;
}
