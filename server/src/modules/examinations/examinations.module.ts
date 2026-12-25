import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AcademicModule } from '../academic/academic.module';
import { ResourcesModule } from '../resources/resources.module';
import { StorageModule } from '../storage/storage.module';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module';
import { ExaminationsController } from './controllers/examinations.controller';
import { StudentExaminationsController } from './controllers/student-examinations.controller';
import { ExaminationDeletionChecker } from './deletion/examination-deletion.checker';
import { ExaminationAccess } from './entities/examination-access.entity';
import { Examination } from './entities/examination.entity';
import {
  DefaultExaminationAccessPolicy,
  EXAMINATION_ACCESS_POLICY,
} from './policies/examination-access.policy';
import { ExaminationsService } from './services/examinations.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Examination, ExaminationAccess]),
    AcademicModule,
    ResourcesModule,
    StorageModule,
    SubscriptionsModule,
  ],
  controllers: [ExaminationsController, StudentExaminationsController],
  providers: [
    ExaminationsService,
    ExaminationDeletionChecker,
    {
      provide: EXAMINATION_ACCESS_POLICY,
      useClass: DefaultExaminationAccessPolicy,
    },
  ],
  exports: [TypeOrmModule, EXAMINATION_ACCESS_POLICY],
})
export class ExaminationsModule {}
