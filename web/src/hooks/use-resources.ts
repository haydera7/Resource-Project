'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CategoryFormValues,
  UpdateResourceFormValues,
} from '@/lib/resource-schemas';
import { categoriesService } from '@/services/categories.service';
import { resourcesService } from '@/services/resources.service';
import {
  ListCategoriesParams,
  ListResourcesParams,
  ResourceStatus,
} from '@/types/resources';

export const resourceKeys = {
  categories: ['categories'] as const,
  categoriesList: (params: ListCategoriesParams) =>
    ['categories', 'list', params] as const,
  resources: ['resources'] as const,
  resourcesList: (params: ListResourcesParams) =>
    ['resources', 'list', params] as const,
  resourceDetail: (id: string) => ['resources', 'detail', id] as const,
};

export function useCategoriesQuery(
  params: ListCategoriesParams,
  enabled = true,
) {
  return useQuery({
    queryKey: resourceKeys.categoriesList(params),
    queryFn: () => categoriesService.list(params),
    enabled,
  });
}

export function useCreateCategoryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: CategoryFormValues) => categoriesService.create(values),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: resourceKeys.categories }),
  });
}

export function useUpdateCategoryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, values }: { id: string; values: CategoryFormValues }) =>
      categoriesService.update(id, values),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: resourceKeys.categories }),
  });
}

export function useToggleCategoryActiveMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      isActive ? categoriesService.activate(id) : categoriesService.deactivate(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: resourceKeys.categories }),
  });
}

export function useDeleteCategoryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => categoriesService.remove(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: resourceKeys.categories }),
  });
}

export function useResourcesQuery(params: ListResourcesParams, enabled = true) {
  return useQuery({
    queryKey: resourceKeys.resourcesList(params),
    queryFn: () => resourcesService.list(params),
    enabled,
    refetchInterval: (query) => {
      if (typeof document !== 'undefined' && document.hidden) {
        return false;
      }
      const rows = query.state.data?.data ?? [];
      const hasActiveConversion = rows.some(
        (r) =>
          r.conversionStatus === 'PENDING' ||
          r.conversionStatus === 'PROCESSING',
      );
      return hasActiveConversion ? 4000 : false;
    },
  });
}

export function useUpdateResourceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: UpdateResourceFormValues;
    }) => resourcesService.updateMetadata(id, values),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: resourceKeys.resources }),
  });
}

export function useSetResourceStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ResourceStatus }) =>
      resourcesService.setStatus(id, status),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: resourceKeys.resources }),
  });
}

export function useRetryConversionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => resourcesService.retryConversion(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: resourceKeys.resources }),
  });
}

export function useDeleteResourceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => resourcesService.remove(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: resourceKeys.resources }),
  });
}
