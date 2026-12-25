'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PlanFormValues } from '@/lib/plan-schemas';
import { plansService } from '@/services/plans.service';
import { ListPlansParams } from '@/types/plans';

export const planKeys = {
  all: ['plans'] as const,
  list: (params: ListPlansParams) => ['plans', 'list', params] as const,
  detail: (id: string) => ['plans', 'detail', id] as const,
};

export function usePlansQuery(params: ListPlansParams, enabled = true) {
  return useQuery({
    queryKey: planKeys.list(params),
    queryFn: () => plansService.list(params),
    enabled,
  });
}

export function usePlanQuery(id: string | null) {
  return useQuery({
    queryKey: planKeys.detail(id ?? ''),
    queryFn: () => plansService.getById(id!),
    enabled: Boolean(id),
  });
}

export function useCreatePlanMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: PlanFormValues) => plansService.create(values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: planKeys.all }),
  });
}

export function useUpdatePlanMetadataMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, values }: { id: string; values: PlanFormValues }) =>
      plansService.updateMetadata(id, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: planKeys.all }),
  });
}

export function useReplacePlanLimitsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      limits,
    }: {
      id: string;
      limits: PlanFormValues['limits'];
    }) => plansService.replaceLimits(id, limits),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: planKeys.all }),
  });
}

export function useTogglePlanActiveMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      isActive ? plansService.activate(id) : plansService.deactivate(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: planKeys.all }),
  });
}

export function useMakeDefaultPlanMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => plansService.makeDefault(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: planKeys.all }),
  });
}

export function useDeletePlanMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => plansService.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: planKeys.all }),
  });
}
