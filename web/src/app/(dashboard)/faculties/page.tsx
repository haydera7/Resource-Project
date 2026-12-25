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
import {
  academicKeys,
  useCreateFacultyMutation,
  useDeleteFacultyMutation,
  useFacultiesQuery,
  useUpdateFacultyMutation,
} from '@/hooks/use-academic';
import { useDebounce } from '@/hooks/use-debounce';
import { useUrlTableState } from '@/hooks/use-url-table-state';
import { FacultyFormValues, facultySchema } from '@/lib/academic-schemas';
import { normalizeApiError } from '@/lib/api-client';
import { mapServerErrorsToForm } from '@/lib/auth-schemas';
import { FacultyItem } from '@/types/academic';

function FacultiesContent() {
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
  const [editingFaculty, setEditingFaculty] = useState<FacultyItem | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<FacultyItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const facultiesQuery = useFacultiesQuery({
    page,
    limit: 10,
    search: search || undefined,
  });

  const createMutation = useCreateFacultyMutation();
  const updateMutation = useUpdateFacultyMutation();
  const deleteMutation = useDeleteFacultyMutation();

  const form = useForm<FacultyFormValues>({
    resolver: zodResolver(facultySchema),
    defaultValues: { name: '', description: '' },
  });

  const openCreate = () => {
    setEditingFaculty(null);
    setFormError(null);
    form.reset({ name: '', description: '' });
    setFormOpen(true);
  };

  const openEdit = (faculty: FacultyItem) => {
    setEditingFaculty(faculty);
    setFormError(null);
    form.reset({
      name: faculty.name,
      description: faculty.description ?? '',
    });
    setFormOpen(true);
  };

  const handleSave = async (values: FacultyFormValues) => {
    setFormError(null);
    try {
      if (editingFaculty) {
        await updateMutation.mutateAsync({ id: editingFaculty.id, values });
        toast.success('Faculty updated');
      } else {
        await createMutation.mutateAsync(values);
        toast.success('Faculty created');
      }
      setFormOpen(false);
    } catch (error) {
      const apiErr = normalizeApiError(error);
      if (apiErr.statusCode === 403 || apiErr.statusCode === 404) {
        toast.error(apiErr.messages[0]);
        await queryClient.invalidateQueries({
          queryKey: academicKeys.faculties,
        });
        setFormOpen(false);
        return;
      }
      const unmapped = mapServerErrorsToForm(apiErr, form.setError, [
        'name',
        'description',
      ]);
      setFormError(unmapped);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError(null);
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
      toast.success('Faculty deleted');
    } catch (error) {
      const apiErr = normalizeApiError(error);
      if (apiErr.statusCode === 409) {
        setDeleteError(apiErr.messages.join(' '));
        return;
      }
      if (apiErr.statusCode === 403 || apiErr.statusCode === 404) {
        toast.error(apiErr.messages[0]);
        await queryClient.invalidateQueries({
          queryKey: academicKeys.faculties,
        });
        setDeleteTarget(null);
        return;
      }
      setDeleteError(apiErr.messages.join(' '));
    }
  };

  const columns: DataTableColumn<FacultyItem>[] = [
    {
      key: 'name',
      header: 'Faculty',
      cell: (row) => (
        <div>
          <p className="font-medium">{row.name}</p>
          {row.description && (
            <p className="line-clamp-1 text-xs text-muted-foreground">
              {row.description}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'departments',
      header: 'Departments',
      cell: (row) => (
        <StatusBadge
          label={`${row.departmentCount} department${row.departmentCount === 1 ? '' : 's'}`}
          tone="neutral"
        />
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      cell: (row) => new Date(row.createdAt).toLocaleDateString(),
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
            title="Edit faculty"
            onClick={() => openEdit(row)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Delete faculty"
            onClick={() => {
              setDeleteError(null);
              setDeleteTarget(row);
            }}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faculties"
        description="Create and manage university faculties (SUPER_ADMIN only)."
        actions={
          <Button type="button" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Create Faculty
          </Button>
        }
      />

      <div className="relative max-w-sm">
        <Search className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
        <input
          type="search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search faculties..."
          className="flex h-9 w-full rounded-md border border-input bg-background py-2 pr-3 pl-9 text-sm"
        />
      </div>

      <DataTable
        columns={columns}
        data={facultiesQuery.data?.data ?? []}
        meta={facultiesQuery.data?.meta}
        getRowKey={(row) => row.id}
        isLoading={facultiesQuery.isLoading}
        error={facultiesQuery.error}
        onRetry={() => void facultiesQuery.refetch()}
        onPageChange={setPage}
        emptyTitle="No faculties found"
        emptyDescription={
          search
            ? 'No faculties match your search.'
            : 'Create your first faculty to organize departments and courses.'
        }
        emptyAction={
          !search ? (
            <Button type="button" size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Create Faculty
            </Button>
          ) : undefined
        }
      />

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogHeader>
          <DialogTitle>
            {editingFaculty ? 'Edit Faculty' : 'Create Faculty'}
          </DialogTitle>
          <DialogDescription>
            Faculty names must be unique across the university.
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
            <label htmlFor="faculty-name" className="text-sm font-medium">
              Name
            </label>
            <input
              id="faculty-name"
              type="text"
              placeholder="Engineering"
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
            <label htmlFor="faculty-desc" className="text-sm font-medium">
              Description (optional)
            </label>
            <textarea
              id="faculty-desc"
              rows={3}
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              {...form.register('description')}
            />
            {form.formState.errors.description && (
              <p className="text-xs text-destructive">
                {form.formState.errors.description.message}
              </p>
            )}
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
                : editingFaculty
                  ? 'Save Changes'
                  : 'Create Faculty'}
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
        title="Delete Faculty"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? Deletion is blocked if departments or users depend on this faculty.`}
        confirmLabel="Delete Faculty"
        variant="destructive"
        isLoading={deleteMutation.isPending}
        errorMessage={deleteError}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export default function FacultiesPage() {
  return (
    <AuthGuard allowedRoles={['SUPER_ADMIN']}>
      <Suspense fallback={null}>
        <FacultiesContent />
      </Suspense>
    </AuthGuard>
  );
}
