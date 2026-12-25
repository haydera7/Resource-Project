import { DevicePlatform } from '../enums/notification.enums';
export declare class RegisterDeviceDto {
    token: string;
    platform: DevicePlatform;
}
export declare class UnregisterDeviceDto {
    token: string;
}
