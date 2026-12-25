'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CourseFormValues,
  DepartmentFormValues,
  FacultyFormValues,
} from '@/lib/academic-schemas';
import { coursesService } from '@/services/courses.service';
import { departmentsService } from '@/services/departments.service';
import { facultiesService } from '@/services/faculties.service';
import {
  ListCoursesParams,
  ListDepartmentsParams,
  ListFacultiesParams,
} from '@/types/academic';

export const academicKeys = {
  faculties: ['faculties'] as const,
  facultiesList: (params: ListFacultiesParams) =>
    ['faculties', 'list', params] as const,
  facultyDetail: (id: string) => ['faculties', 'detail', id] as const,
  departments: ['departments'] as const,
  departmentsList: (params: ListDepartmentsParams) =>
    ['departments', 'list', params] as const,
  departmentDetail: (id: string) => ['departments', 'detail', id] as const,
  courses: ['courses'] as const,
  coursesList: (params: ListCoursesParams) =>
    ['courses', 'list', params] as const,
  courseDetail: (id: string) => ['courses', 'detail', id] as const,
};

export function useFacultiesQuery(
  params: ListFacultiesParams,
  enabled = true,
) {
  return useQuery({
    queryKey: academicKeys.facultiesList(params),
    queryFn: () => facultiesService.list(params),
    enabled,
  });
}

export function useCreateFacultyMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: FacultyFormValues) => facultiesService.create(values),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: academicKeys.faculties }),
  });
}

export function useUpdateFacultyMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, values }: { id: string; values: FacultyFormValues }) =>
      facultiesService.update(id, values),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: academicKeys.faculties }),
  });
}

export function useDeleteFacultyMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => facultiesService.remove(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: academicKeys.faculties }),
  });
}

export function useDepartmentsQuery(
  params: ListDepartmentsParams,
  enabled = true,
) {
  return useQuery({
    queryKey: academicKeys.departmentsList(params),
    queryFn: () => departmentsService.list(params),
    enabled,
  });
}

export function useCreateDepartmentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: DepartmentFormValues) =>
      departmentsService.create(values),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: academicKeys.departments }),
        queryClient.invalidateQueries({ queryKey: academicKeys.faculties }),
      ]);
    },
  });
}

export function useUpdateDepartmentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: Omit<DepartmentFormValues, 'facultyId'> & { facultyId?: string };
    }) => departmentsService.update(id, values),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: academicKeys.departments }),
        queryClient.invalidateQueries({ queryKey: academicKeys.faculties }),
      ]);
    },
  });
}

export function useDeleteDepartmentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => departmentsService.remove(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: academicKeys.departments }),
        queryClient.invalidateQueries({ queryKey: academicKeys.faculties }),
      ]);
    },
  });
}

export function useCoursesQuery(params: ListCoursesParams, enabled = true) {
  return useQuery({
    queryKey: academicKeys.coursesList(params),
    queryFn: () => coursesService.list(params),
    enabled,
  });
}

export function useCreateCourseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: CourseFormValues) => coursesService.create(values),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: academicKeys.courses }),
        queryClient.invalidateQueries({ queryKey: academicKeys.departments }),
      ]);
    },
  });
}

export function useUpdateCourseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: Omit<CourseFormValues, 'departmentId'>;
    }) => coursesService.update(id, values),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: academicKeys.courses }),
  });
}

export function useDeleteCourseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => coursesService.remove(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: academicKeys.courses }),
        queryClient.invalidateQueries({ queryKey: academicKeys.departments }),
      ]);
    },
  });
}
