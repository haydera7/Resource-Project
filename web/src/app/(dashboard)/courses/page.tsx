'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { AlertCircle, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { DepartmentAsyncSelect } from '@/components/academic/department-async-select';
import { FacultyAsyncSelect } from '@/components/academic/faculty-async-select';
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
  useCoursesQuery,
  useCreateCourseMutation,
  useDeleteCourseMutation,
  useDepartmentsQuery,
  useUpdateCourseMutation,
} from '@/hooks/use-academic';
import { useDebounce } from '@/hooks/use-debounce';
import { useUrlTableState } from '@/hooks/use-url-table-state';
import { CourseFormValues, courseSchema } from '@/lib/academic-schemas';
import { normalizeApiError } from '@/lib/api-client';
import { mapServerErrorsToForm } from '@/lib/auth-schemas';
import { useAuth } from '@/providers/auth-provider';
import { CourseItem } from '@/types/academic';

function CoursesContent() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const queryClient = useQueryClient();

  const { page, search, getParam, setParam, setPage, setSearch } =
    useUrlTableState();
  const facultyFilter = isSuperAdmin ? getParam('facultyId') : '';
  const departmentFilter = getParam('departmentId');

  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebounce(searchInput, 350);

  useEffect(() => {
    if (debouncedSearch !== search) {
      setSearch(debouncedSearch);
    }
  }, [debouncedSearch, search, setSearch]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<CourseItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CourseItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const departmentsLookup = useDepartmentsQuery({
    page: 1,
    limit: 100,
    facultyId: facultyFilter || undefined,
  });

  const departmentMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const d of departmentsLookup.data?.data ?? []) {
      map.set(d.id, d.name);
    }
    return map;
  }, [departmentsLookup.data]);

  const coursesQuery = useCoursesQuery({
    page,
    limit: 10,
    search: search || undefined,
    departmentId: departmentFilter || undefined,
  });

  const createMutation = useCreateCourseMutation();
  const updateMutation = useUpdateCourseMutation();
  const deleteMutation = useDeleteCourseMutation();

  const form = useForm<CourseFormValues>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      departmentId: '',
      code: '',
      name: '',
      description: '',
    },
  });

  const openCreate = () => {
    setEditingCourse(null);
    setFormError(null);
    form.reset({
      departmentId: departmentFilter || '',
      code: '',
      name: '',
      description: '',
    });
    setFormOpen(true);
  };

  const openEdit = (course: CourseItem) => {
    setEditingCourse(course);
    setFormError(null);
    form.reset({
      departmentId: course.departmentId,
      code: course.code,
      name: course.name,
      description: course.description ?? '',
    });
    setFormOpen(true);
  };

  const handleSave = async (values: CourseFormValues) => {
    setFormError(null);
    try {
      if (editingCourse) {
        await updateMutation.mutateAsync({
          id: editingCourse.id,
          values: {
            code: values.code,
            name: values.name,
            description: values.description,
          },
        });
        toast.success('Course updated');
      } else {
        await createMutation.mutateAsync(values);
        toast.success('Course created');
      }
      setFormOpen(false);
    } catch (error) {
      const apiErr = normalizeApiError(error);
      if (apiErr.statusCode === 403 || apiErr.statusCode === 404) {
        toast.error(apiErr.messages[0]);
        await queryClient.invalidateQueries({ queryKey: academicKeys.courses });
        setFormOpen(false);
        return;
      }
      const unmapped = mapServerErrorsToForm(apiErr, form.setError, [
        'departmentId',
        'code',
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
      toast.success('Course deleted');
    } catch (error) {
      const apiErr = normalizeApiError(error);
      if (apiErr.statusCode === 409) {
        setDeleteError(apiErr.messages.join(' '));
        return;
      }
      if (apiErr.statusCode === 403 || apiErr.statusCode === 404) {
        toast.error(apiErr.messages[0]);
        await queryClient.invalidateQueries({ queryKey: academicKeys.courses });
        setDeleteTarget(null);
        return;
      }
      setDeleteError(apiErr.messages.join(' '));
    }
  };

  const columns: DataTableColumn<CourseItem>[] = [
    {
      key: 'code',
      header: 'Code',
      cell: (row) => <StatusBadge label={row.code} tone="info" />,
    },
    {
      key: 'name',
      header: 'Course',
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
      key: 'department',
      header: 'Department',
      cell: (row) =>
        row.department?.name ??
        departmentMap.get(row.departmentId) ??
        row.departmentId,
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
            title="Edit course"
            onClick={() => openEdit(row)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Delete course"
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
        title="Courses"
        description="Manage courses offered under departments."
        actions={
          <Button type="button" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Create Course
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
            placeholder="Search by code or name..."
            className="flex h-9 w-full rounded-md border border-input bg-background py-2 pr-3 pl-9 text-sm"
          />
        </div>

        {isSuperAdmin && (
          <div className="w-full sm:w-56">
            <FacultyAsyncSelect
              value={facultyFilter}
              onChange={(val) => {
                setParam('facultyId', val || null);
                setParam('departmentId', null);
              }}
              placeholder="All faculties"
            />
          </div>
        )}

        <div className="w-full sm:w-64">
          <DepartmentAsyncSelect
            value={departmentFilter}
            onChange={(val) => setParam('departmentId', val || null)}
            facultyId={facultyFilter || undefined}
            disabled={isSuperAdmin && !facultyFilter && false}
            placeholder="All departments"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={coursesQuery.data?.data ?? []}
        meta={coursesQuery.data?.meta}
        getRowKey={(row) => row.id}
        isLoading={coursesQuery.isLoading}
        error={coursesQuery.error}
        onRetry={() => void coursesQuery.refetch()}
        onPageChange={setPage}
        emptyTitle="No courses found"
        emptyDescription={
          search || departmentFilter
            ? 'No courses match the active filters.'
            : 'Create a course under a department to get started.'
        }
        emptyAction={
          !search && !departmentFilter ? (
            <Button type="button" size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Create Course
            </Button>
          ) : undefined
        }
      />

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogHeader>
          <DialogTitle>
            {editingCourse ? 'Edit Course' : 'Create Course'}
          </DialogTitle>
          <DialogDescription>
            Course codes must be unique within their department.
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
            <Controller
              control={form.control}
              name="departmentId"
              render={({ field }) => (
                <DepartmentAsyncSelect
                  value={field.value}
                  onChange={field.onChange}
                  disabled={Boolean(editingCourse)}
                  clearable={false}
                  selectedLabel={
                    editingCourse
                      ? departmentMap.get(editingCourse.departmentId)
                      : undefined
                  }
                />
              )}
            />
            {form.formState.errors.departmentId && (
              <p className="text-xs text-destructive">
                {form.formState.errors.departmentId.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label htmlFor="course-code" className="text-sm font-medium">
              Course Code
            </label>
            <input
              id="course-code"
              type="text"
              placeholder="SWE201"
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              {...form.register('code')}
            />
            {form.formState.errors.code && (
              <p className="text-xs text-destructive">
                {form.formState.errors.code.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label htmlFor="course-name" className="text-sm font-medium">
              Course Name
            </label>
            <input
              id="course-name"
              type="text"
              placeholder="Data Structures & Algorithms"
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
            <label htmlFor="course-desc" className="text-sm font-medium">
              Description (optional)
            </label>
            <textarea
              id="course-desc"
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
                : editingCourse
                  ? 'Save Changes'
                  : 'Create Course'}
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
        title="Delete Course"
        description={`Are you sure you want to delete "${deleteTarget?.code} — ${deleteTarget?.name}"? Deletion is blocked if resources or examinations depend on this course.`}
        confirmLabel="Delete Course"
        variant="destructive"
        isLoading={deleteMutation.isPending}
        errorMessage={deleteError}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export default function CoursesPage() {
  return (
    <AuthGuard allowedRoles={['SUPER_ADMIN', 'ADMIN']}>
      <Suspense fallback={null}>
        <CoursesContent />
      </Suspense>
    </AuthGuard>
  );
}
