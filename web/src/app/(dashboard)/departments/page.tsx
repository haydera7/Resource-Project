'use client';

import { useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { DepartmentFormDialog } from '@/components/academic/department-form-dialog';
import { FacultyAsyncSelect } from '@/components/academic/faculty-async-select';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { DataTable, DataTableColumn } from '@/components/common/data-table';
import { PageHeader } from '@/components/common/page-header';
import { StatusBadge } from '@/components/common/status-badge';
import { AuthGuard } from '@/components/layout/auth-guard';
import { Button } from '@/components/ui/button';
import {
  academicKeys,
  useCreateDepartmentMutation,
  useDeleteDepartmentMutation,
  useDepartmentsQuery,
  useFacultiesQuery,
  useUpdateDepartmentMutation,
} from '@/hooks/use-academic';
import { useDebounce } from '@/hooks/use-debounce';
import { useUrlTableState } from '@/hooks/use-url-table-state';
import { DepartmentFormValues } from '@/lib/academic-schemas';
import { normalizeApiError } from '@/lib/api-client';
import { useAuth } from '@/providers/auth-provider';
import { DepartmentItem } from '@/types/academic';

function DepartmentsContent() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const queryClient = useQueryClient();

  const { page, search, getParam, setParam, setPage, setSearch } =
    useUrlTableState();
  const facultyFilter = isSuperAdmin ? getParam('facultyId') : '';

  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebounce(searchInput, 350);

  useEffect(() => {
    if (debouncedSearch !== search) {
      setSearch(debouncedSearch);
    }
  }, [debouncedSearch, search, setSearch]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<DepartmentItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DepartmentItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const facultiesQuery = useFacultiesQuery({ page: 1, limit: 100 });
  const facultyMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const f of facultiesQuery.data?.data ?? []) {
      map.set(f.id, f.name);
    }
    return map;
  }, [facultiesQuery.data]);

  const assignedFacultyName = user?.facultyId
    ? facultyMap.get(user.facultyId)
    : undefined;

  const departmentsQuery = useDepartmentsQuery({
    page,
    limit: 10,
    search: search || undefined,
    facultyId: facultyFilter || undefined,
  });

  const createMutation = useCreateDepartmentMutation();
  const updateMutation = useUpdateDepartmentMutation();
  const deleteMutation = useDeleteDepartmentMutation();

  const handleSave = async (values: DepartmentFormValues) => {
    try {
      if (editingDept) {
        await updateMutation.mutateAsync({
          id: editingDept.id,
          values: isSuperAdmin
            ? values
            : { name: values.name, code: values.code },
        });
        toast.success('Department updated');
      } else {
        await createMutation.mutateAsync(values);
        toast.success('Department created');
      }
    } catch (error) {
      const apiErr = normalizeApiError(error);
      if (apiErr.statusCode === 403 || apiErr.statusCode === 404) {
        toast.error(apiErr.messages[0]);
        await queryClient.invalidateQueries({
          queryKey: academicKeys.departments,
        });
        setFormOpen(false);
        return;
      }
      throw error;
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError(null);
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
      toast.success('Department deleted');
    } catch (error) {
      const apiErr = normalizeApiError(error);
      if (apiErr.statusCode === 409) {
        setDeleteError(apiErr.messages.join(' '));
        return;
      }
      if (apiErr.statusCode === 403 || apiErr.statusCode === 404) {
        toast.error(apiErr.messages[0]);
        await queryClient.invalidateQueries({
          queryKey: academicKeys.departments,
        });
        setDeleteTarget(null);
        return;
      }
      setDeleteError(apiErr.messages.join(' '));
    }
  };

  const columns: DataTableColumn<DepartmentItem>[] = [
    {
      key: 'name',
      header: 'Department',
      cell: (row) => <span className="font-medium">{row.name}</span>,
    },
    {
      key: 'code',
      header: 'Code',
      cell: (row) =>
        row.code ? (
          <StatusBadge label={row.code} tone="info" />
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
    {
      key: 'faculty',
      header: 'Faculty',
      cell: (row) =>
        row.faculty?.name ?? facultyMap.get(row.facultyId) ?? row.facultyId,
    },
    {
      key: 'courses',
      header: 'Courses',
      cell: (row) => (
        <StatusBadge
          label={`${row.courseCount} course${row.courseCount === 1 ? '' : 's'}`}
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
            title="Edit department"
            onClick={() => {
              setEditingDept(row);
              setFormOpen(true);
            }}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Delete department"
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
        title="Departments"
        description={
          isSuperAdmin
            ? 'Manage departments across all university faculties.'
            : `Managing departments for ${assignedFacultyName ?? 'your assigned faculty'}.`
        }
        actions={
          <Button
            type="button"
            onClick={() => {
              setEditingDept(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Create Department
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name or code..."
            className="flex h-9 w-full rounded-md border border-input bg-background py-2 pr-3 pl-9 text-sm"
          />
        </div>
        {isSuperAdmin && (
          <div className="w-full sm:w-64">
            <FacultyAsyncSelect
              value={facultyFilter}
              onChange={(val) => setParam('facultyId', val || null)}
              placeholder="All faculties"
            />
          </div>
        )}
      </div>

      <DataTable
        columns={columns}
        data={departmentsQuery.data?.data ?? []}
        meta={departmentsQuery.data?.meta}
        getRowKey={(row) => row.id}
        isLoading={departmentsQuery.isLoading}
        error={departmentsQuery.error}
        onRetry={() => void departmentsQuery.refetch()}
        onPageChange={setPage}
        emptyTitle="No departments found"
        emptyDescription={
          search || facultyFilter
            ? 'No departments match the active filters.'
            : 'Create a department to start adding courses.'
        }
        emptyAction={
          !search && !facultyFilter ? (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setEditingDept(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Create Department
            </Button>
          ) : undefined
        }
      />

      {user && (
        <DepartmentFormDialog
          open={formOpen}
          onOpenChange={setFormOpen}
          role={user.role}
          assignedFacultyId={user.facultyId}
          assignedFacultyName={assignedFacultyName}
          editingDepartment={editingDept}
          isSubmitting={createMutation.isPending || updateMutation.isPending}
          onSubmitValues={handleSave}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
            setDeleteError(null);
          }
        }}
        title="Delete Department"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? Deletion is blocked if courses or students depend on this department.`}
        confirmLabel="Delete Department"
        variant="destructive"
        isLoading={deleteMutation.isPending}
        errorMessage={deleteError}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export default function DepartmentsPage() {
  return (
    <AuthGuard allowedRoles={['SUPER_ADMIN', 'ADMIN']}>
      <Suspense fallback={null}>
        <DepartmentsContent />
      </Suspense>
    </AuthGuard>
  );
}
