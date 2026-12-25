import { PaginationParams } from '@/types/api';

export interface FacultyItem {
  id: string;
  name: string;
  description: string | null;
  departmentCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface DepartmentItem {
  id: string;
  name: string;
  code: string | null;
  facultyId: string;
  faculty?: { id: string; name: string };
  courseCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CourseItem {
  id: string;
  name: string;
  code: string;
  description: string | null;
  departmentId: string;
  department?: { id: string; name: string };
  createdAt: string;
  updatedAt: string;
}

export interface ListFacultiesParams extends PaginationParams {
  search?: string;
}

export interface ListDepartmentsParams extends PaginationParams {
  search?: string;
  facultyId?: string;
}

export interface ListCoursesParams extends PaginationParams {
  search?: string;
  departmentId?: string;
}
