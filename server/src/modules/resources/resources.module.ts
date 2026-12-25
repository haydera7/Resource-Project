import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AcademicModule } from '../academic/academic.module';
import { StorageModule } from '../storage/storage.module';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module';
import { CategoriesController } from './controllers/categories.controller';
import { ResourcesController } from './controllers/resources.controller';
import { StudentResourcesController } from './controllers/student-resources.controller';
import { ResourceDeletionChecker } from './deletion/resource-deletion.checker';
import { Category } from './entities/category.entity';
import { ResourceAccess } from './entities/resource-access.entity';
import { Resource } from './entities/resource.entity';
import {
  DefaultResourceAccessPolicy,
  RESOURCE_ACCESS_POLICY,
} from './policies/resource-access.policy';
import { CategoriesService } from './services/categories.service';
import { ConversionService } from './services/conversion.service';
import { FileValidationService } from './services/file-validation.service';
import { ResourcesService } from './services/resources.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Category, Resource, ResourceAccess]),
    AcademicModule,
    StorageModule,
    SubscriptionsModule,
  ],
  controllers: [
    CategoriesController,
    ResourcesController,
    StudentResourcesController,
  ],
  providers: [
    CategoriesService,
    FileValidationService,
    ConversionService,
    ResourcesService,
    ResourceDeletionChecker,
    {
      provide: RESOURCE_ACCESS_POLICY,
      useClass: DefaultResourceAccessPolicy,
    },
  ],
  exports: [
    TypeOrmModule,
    RESOURCE_ACCESS_POLICY,
    FileValidationService,
    ConversionService,
  ],
})
export class ResourcesModule {}
