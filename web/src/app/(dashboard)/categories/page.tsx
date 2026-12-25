'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { AlertCircle, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Suspense, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { DataTable, DataTableColumn } from '@/components/common/data-table';
import { PageHeader } from '@/components/common/page-header';
import { StatusBadge } from '@/components/common/status-badge';
import { AuthGuard } from '@/components/layout/auth-guard';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useDebounce } from '@/hooks/use-debounce';
import {
  resourceKeys,
  useCategoriesQuery,
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useToggleCategoryActiveMutation,
  useUpdateCategoryMutation,
} from '@/hooks/use-resources';
import { useUrlTableState } from '@/hooks/use-url-table-state';
import { normalizeApiError } from '@/lib/api-client';
import { mapServerErrorsToForm } from '@/lib/auth-schemas';
import { PLAN_LIMIT_LABELS } from '@/lib/plan-helpers';
import { CategoryFormValues, categorySchema } from '@/lib/resource-schemas';
import { ALL_PLAN_LIMIT_TYPES, PlanLimitType } from '@/types/plans';
import { CategoryItem } from '@/types/resources';

function CategoriesContent() {
  const queryClient = useQueryClient();
  const { page, search, setPage, setSearch } = useUrlTableState();
  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebounce(searchInput, 350);

  useEffect(() => {
    if (debouncedSearch !== search) {
      setSearch(debouncedSearch);
    }
  }, [debouncedSearch, search, setSearch]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<CategoryItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const categoriesQuery = useCategoriesQuery({
    page,
    limit: 15,
    search: search || undefined,
  });

  const createMutation = useCreateCategoryMutation();
  const updateMutation = useUpdateCategoryMutation();
  const toggleMutation = useToggleCategoryActiveMutation();
  const deleteMutation = useDeleteCategoryMutation();

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', planLimitType: null },
  });

  const openCreate = () => {
    setEditingCategory(null);
    setFormError(null);
    form.reset({ name: '', planLimitType: null });
    setFormOpen(true);
  };

  const openEdit = (category: CategoryItem) => {
    setEditingCategory(category);
    setFormError(null);
    form.reset({
      name: category.name,
      planLimitType: category.planLimitType ?? null,
    });
    setFormOpen(true);
  };

  const handleSave = async (values: CategoryFormValues) => {
    setFormError(null);
    try {
      if (editingCategory) {
        await updateMutation.mutateAsync({ id: editingCategory.id, values });
        toast.success('Category updated');
      } else {
        await createMutation.mutateAsync(values);
        toast.success('Category created');
      }
      setFormOpen(false);
    } catch (error) {
      const apiErr = normalizeApiError(error);
      if (apiErr.statusCode === 403 || apiErr.statusCode === 404) {
        toast.error(apiErr.messages[0]);
        await queryClient.invalidateQueries({
          queryKey: resourceKeys.categories,
        });
        setFormOpen(false);
        return;
      }
      const unmapped = mapServerErrorsToForm(apiErr, form.setError, ['name']);
      setFormError(unmapped);
    }
  };

  const handleToggleActive = async (category: CategoryItem) => {
    try {
      await toggleMutation.mutateAsync({
        id: category.id,
        isActive: !category.isActive,
      });
      toast.success(
        category.isActive ? 'Category deactivated' : 'Category activated',
      );
    } catch (error) {
      const apiErr = normalizeApiError(error);
      toast.error(apiErr.messages[0]);
      await queryClient.invalidateQueries({
        queryKey: resourceKeys.categories,
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError(null);
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
      toast.success('Category deleted');
    } catch (error) {
      const apiErr = normalizeApiError(error);
      if (apiErr.statusCode === 409 || apiErr.statusCode === 400) {
        setDeleteError(apiErr.messages.join(' '));
        return;
      }
      if (apiErr.statusCode === 403 || apiErr.statusCode === 404) {
        toast.error(apiErr.messages[0]);
        await queryClient.invalidateQueries({
          queryKey: resourceKeys.categories,
        });
        setDeleteTarget(null);
        return;
      }
      setDeleteError(apiErr.messages.join(' '));
    }
  };

  const columns: DataTableColumn<CategoryItem>[] = [
    {
      key: 'name',
      header: 'Category',
      cell: (row) => <span className="font-medium">{row.name}</span>,
    },
    {
      key: 'system',
      header: 'Type',
      cell: (row) =>
        row.isSystem ? (
          <StatusBadge label="System" tone="info" />
        ) : (
          <StatusBadge label="Custom" tone="neutral" />
        ),
    },
    {
      key: 'planLimitType',
      header: 'Plan Limit Type',
      cell: (row) =>
        row.planLimitType ? (
          <StatusBadge
            label={PLAN_LIMIT_LABELS[row.planLimitType]}
            tone="neutral"
          />
        ) : (
          <span className="text-xs text-muted-foreground">
            Not set (counts as Other)
          </span>
        ),
    },
    {
      key: 'active',
      header: 'Status',
      cell: (row) => (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={toggleMutation.isPending}
          onClick={() => void handleToggleActive(row)}
          title={row.isActive ? 'Click to deactivate' : 'Click to activate'}
          className="h-auto p-0 hover:bg-transparent"
        >
          <StatusBadge
            label={row.isActive ? 'Active' : 'Inactive'}
            tone={row.isActive ? 'success' : 'danger'}
          />
        </Button>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      cell: (row) => (
        <div className="flex justify-end gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Edit category"
            onClick={() => openEdit(row)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={row.isSystem}
            title={
              row.isSystem
                ? 'System categories cannot be deleted'
                : 'Delete category'
            }
            onClick={() => {
              setDeleteError(null);
              setDeleteTarget(row);
            }}
          >
            <Trash2
              className={
                row.isSystem
                  ? 'h-4 w-4 text-muted-foreground/40'
                  : 'h-4 w-4 text-destructive'
              }
            />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        description="Manage resource categories (SUPER_ADMIN only). System categories cannot be deleted."
        actions={
          <Button type="button" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Create Category
          </Button>
        }
      />

      <div className="relative max-w-sm">
        <Search className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
        <input
          type="search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search categories..."
          className="flex h-9 w-full rounded-md border border-input bg-background py-2 pr-3 pl-9 text-sm"
        />
      </div>

      <DataTable
        columns={columns}
        data={categoriesQuery.data?.data ?? []}
        meta={categoriesQuery.data?.meta}
        getRowKey={(row) => row.id}
        isLoading={categoriesQuery.isLoading}
        error={categoriesQuery.error}
        onRetry={() => void categoriesQuery.refetch()}
        onPageChange={setPage}
        emptyTitle="No categories found"
        emptyDescription={
          search
            ? 'No categories match your search.'
            : 'Create a category to classify academic resources.'
        }
        emptyAction={
          !search ? (
            <Button type="button" size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Create Category
            </Button>
          ) : undefined
        }
      />

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogHeader>
          <DialogTitle>
            {editingCategory ? 'Edit Category' : 'Create Category'}
          </DialogTitle>
          <DialogDescription>
            Category names must be unique across the system.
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
            <label htmlFor="category-name" className="text-sm font-medium">
              Name
            </label>
            <input
              id="category-name"
              type="text"
              placeholder="Lecture Notes"
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              {...form.register('name')}
            />
            {form.formState.errors.name && (
              <p className="text-xs text-destructive">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label
              htmlFor="category-plan-limit-type"
              className="text-sm font-medium"
            >
              Plan Limit Type
            </label>
            <select
              id="category-plan-limit-type"
              value={form.watch('planLimitType') ?? ''}
              onChange={(e) =>
                form.setValue(
                  'planLimitType',
                  e.target.value ? (e.target.value as PlanLimitType) : null,
                )
              }
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">Not set (counts as Other)</option>
              {ALL_PLAN_LIMIT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {PLAN_LIMIT_LABELS[type]}
                </option>
              ))}
            </select>
            <p className="text-xs text-muted-foreground">
              Videos are always counted as Videos, whatever the category.
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setFormOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {createMutation.isPending || updateMutation.isPending
                ? 'Saving...'
                : editingCategory
                  ? 'Save Changes'
                  : 'Create Category'}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
            setDeleteError(null);
          }
        }}
        title="Delete Category"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? Categories with linked resources cannot be deleted.`}
        confirmLabel="Delete Category"
        variant="destructive"
        isLoading={deleteMutation.isPending}
        errorMessage={deleteError}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <AuthGuard allowedRoles={['SUPER_ADMIN']}>
      <Suspense fallback={null}>
        <CategoriesContent />
      </Suspense>
    </AuthGuard>
  );
}
