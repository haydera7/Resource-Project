import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Repository } from 'typeorm';
import { DeviceToken } from '../entities/device-token.entity';
import { DevicePlatform } from '../enums/notification.enums';

@Injectable()
export class DevicesService {
  constructor(
    @InjectRepository(DeviceToken)
    private readonly deviceTokensRepository: Repository<DeviceToken>,
  ) {}

  async registerDevice(
    userId: string,
    token: string,
    platform: DevicePlatform = DevicePlatform.ANDROID,
  ): Promise<DeviceToken> {
    const now = new Date();
    const existing = await this.deviceTokensRepository.findOne({
      where: { token },
    });

    if (existing) {
      existing.userId = userId;
      existing.platform = platform;
      existing.lastSeenAt = now;
      existing.revokedAt = null;
      return this.deviceTokensRepository.save(existing);
    }

    const created = this.deviceTokensRepository.create({
      userId,
      token,
      platform,
      lastSeenAt: now,
      revokedAt: null,
    });
    return this.deviceTokensRepository.save(created);
  }

  async unregisterDevice(userId: string, token: string): Promise<void> {
    await this.deviceTokensRepository.update(
      { userId, token, revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
  }

  async getActiveTokensForUser(userId: string): Promise<DeviceToken[]> {
    return this.deviceTokensRepository.find({
      where: { userId, revokedAt: IsNull() },
      order: { lastSeenAt: 'DESC' },
    });
  }

  async revokeTokens(tokens: string[]): Promise<void> {
    if (tokens.length === 0) return;
    await this.deviceTokensRepository.update(
      { token: In(tokens), revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
  }
}
