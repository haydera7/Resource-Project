import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import {
  STUDENT_REGISTERED_EVENT,
  StudentRegisteredEvent,
} from '../../auth/events/student-registered.event';
import { SubscriptionsService } from '../services/subscriptions.service';

@Injectable()
export class StudentRegisteredListener {
  private readonly logger = new Logger(StudentRegisteredListener.name);

  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @OnEvent(STUDENT_REGISTERED_EVENT)
  async handleStudentRegistered(event: StudentRegisteredEvent): Promise<void> {
    try {
      await this.subscriptionsService.ensureFreeSubscription(event.studentId);
      this.logger.debug(
        `Assigned default Free Plan subscription for student ${event.studentId}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to assign Free Plan subscription for student ${event.studentId}: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }
}
