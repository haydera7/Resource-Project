'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { AlertCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  resourceKeys,
  useCategoriesQuery,
  useUpdateResourceMutation,
} from '@/hooks/use-resources';
import { normalizeApiError } from '@/lib/api-client';
import { mapServerErrorsToForm } from '@/lib/auth-schemas';
import {
  UpdateResourceFormInput,
  UpdateResourceFormValues,
  updateResourceSchema,
} from '@/lib/resource-schemas';
import { ResourceItem } from '@/types/resources';

export interface ResourceEditDialogProps {
  resource: ResourceItem | null;
  departmentName?: string;
  onOpenChange: (open: boolean) => void;
}

export function ResourceEditDialog({
  resource,
  departmentName,
  onOpenChange,
}: ResourceEditDialogProps) {
  const queryClient = useQueryClient();
  const [formError, setFormError] = useState<string | null>(null);

  const categoriesQuery = useCategoriesQuery({ page: 1, limit: 100 });
  const activeCategories = (categoriesQuery.data?.data ?? []).filter(
    (c) => c.isActive || c.id === resource?.categoryId,
  );

  const updateMutation = useUpdateResourceMutation();

  const form = useForm<
    UpdateResourceFormInput,
    unknown,
    UpdateResourceFormValues
  >({
    resolver: zodResolver(updateResourceSchema),
    defaultValues: {
      title: '',
      description: '',
      categoryId: '',
      semester: '',
    },
  });

  useEffect(() => {
    if (!resource) return;
    form.reset({
      title: resource.title,
      description: resource.description ?? '',
      categoryId: resource.categoryId,
      semester: resource.semester ?? '',
    });
  }, [form, resource]);

  const handleSave = async (values: UpdateResourceFormValues) => {
    if (!resource) return;
    setFormError(null);
    try {
      await updateMutation.mutateAsync({ id: resource.id, values });
      toast.success('Resource metadata updated');
      onOpenChange(false);
    } catch (error) {
      const apiErr = normalizeApiError(error);
      if (apiErr.statusCode === 403 || apiErr.statusCode === 404) {
        toast.error(apiErr.messages[0]);
        await queryClient.invalidateQueries({
          queryKey: resourceKeys.resources,
        });
        onOpenChange(false);
        return;
      }
      const unmapped = mapServerErrorsToForm(apiErr, form.setError, [
        'title',
        'description',
        'categoryId',
        'semester',
      ]);
      setFormError(unmapped);
    }
  };

  return (
    <Dialog
      open={Boolean(resource)}
      onOpenChange={(next) => {
        if (!next) setFormError(null);
        onOpenChange(next);
      }}
    >
      <DialogHeader>
        <DialogTitle>Edit Resource Metadata</DialogTitle>
        <DialogDescription>
          Department cannot be changed after upload.
        </DialogDescription>
      </DialogHeader>

      <form
        onSubmit={(e) => void form.handleSubmit(handleSave)(e)}
        className="mt-4 space-y-4"
        noValidate
      >
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <div className="space-y-1">
          <label className="text-sm font-medium">Department</label>
          <input
            type="text"
            readOnly
            disabled
            value={departmentName ?? resource?.departmentId ?? ''}
            className="flex h-9 w-full cursor-not-allowed rounded-md border border-input bg-muted px-3 text-sm text-muted-foreground"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="edit-res-title" className="text-sm font-medium">
            Title
          </label>
          <input
            id="edit-res-title"
            type="text"
            className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            {...form.register('title')}
          />
          {form.formState.errors.title && (
            <p className="text-xs text-destructive">
              {form.formState.errors.title.message}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <label htmlFor="edit-res-desc" className="text-sm font-medium">
            Description (optional)
          </label>
          <textarea
            id="edit-res-desc"
            rows={2}
            className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            {...form.register('description')}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="edit-res-cat" className="text-sm font-medium">
              Category
            </label>
            <select
              id="edit-res-cat"
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              {...form.register('categoryId')}
            >
              {activeCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="edit-res-sem" className="text-sm font-medium">
              Semester (optional)
            </label>
            <input
              id="edit-res-sem"
              type="number"
              min={1}
              max={12}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              {...form.register('semester')}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={updateMutation.isPending}>
            {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
