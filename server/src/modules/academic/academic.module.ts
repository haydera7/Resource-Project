import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { AcademicController } from './academic.controller';
import { AcademicService } from './academic.service';
import { CoursesController } from './controllers/courses.controller';
import { DepartmentsController } from './controllers/departments.controller';
import { FacultiesController } from './controllers/faculties.controller';
import { DeletionGuardService } from './deletion/deletion-guard.service';
import { Course } from './entities/course.entity';
import { Department } from './entities/department.entity';
import { Faculty } from './entities/faculty.entity';
import { AcademicScopeService } from './services/academic-scope.service';
import { CoursesService } from './services/courses.service';
import { DepartmentsService } from './services/departments.service';
import { FacultiesService } from './services/faculties.service';

@Module({
  imports: [TypeOrmModule.forFeature([Faculty, Department, Course, User])],
  controllers: [
    AcademicController,
    FacultiesController,
    DepartmentsController,
    CoursesController,
  ],
  providers: [
    AcademicService,
    FacultiesService,
    DepartmentsService,
    CoursesService,
    AcademicScopeService,
    DeletionGuardService,
  ],
  exports: [TypeOrmModule, AcademicScopeService, DeletionGuardService],
})
export class AcademicModule {}
