import { Repository } from 'typeorm';
import { DeviceToken } from '../entities/device-token.entity';
import { DevicePlatform } from '../enums/notification.enums';
export declare class DevicesService {
    private readonly deviceTokensRepository;
    constructor(deviceTokensRepository: Repository<DeviceToken>);
    registerDevice(userId: string, token: string, platform?: DevicePlatform): Promise<DeviceToken>;
    unregisterDevice(userId: string, token: string): Promise<void>;
    getActiveTokensForUser(userId: string): Promise<DeviceToken[]>;
    revokeTokens(tokens: string[]): Promise<void>;
}
