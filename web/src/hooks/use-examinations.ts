'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { UpdateExaminationFormValues } from '@/lib/examination-schemas';
import { examinationsService } from '@/services/examinations.service';
import { ListExaminationsParams } from '@/types/examinations';

export const examinationKeys = {
  all: ['examinations'] as const,
  list: (params: ListExaminationsParams) =>
    ['examinations', 'list', params] as const,
  detail: (id: string) => ['examinations', 'detail', id] as const,
};

export function useExaminationsQuery(
  params: ListExaminationsParams,
  enabled = true,
) {
  return useQuery({
    queryKey: examinationKeys.list(params),
    queryFn: () => examinationsService.list(params),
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

export function useUpdateExaminationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: UpdateExaminationFormValues;
    }) => examinationsService.updateMetadata(id, values),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: examinationKeys.all }),
  });
}

export function useRetryExaminationConversionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => examinationsService.retryConversion(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: examinationKeys.all }),
  });
}

export function useDeleteExaminationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => examinationsService.remove(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: examinationKeys.all }),
  });
}
