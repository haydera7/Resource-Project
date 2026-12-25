import { EventEmitter2 } from '@nestjs/event-emitter';
import { DataSource } from 'typeorm';
export declare class SubscriptionExpiryJob {
    private readonly dataSource;
    private readonly eventEmitter;
    private readonly logger;
    constructor(dataSource: DataSource, eventEmitter: EventEmitter2);
    expireOverdueSubscriptions(): Promise<number>;
}
