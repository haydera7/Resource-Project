'use client';

import { useQueryClient } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { DepartmentAsyncSelect } from '@/components/academic/department-async-select';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { PageHeader } from '@/components/common/page-header';
import { AuthGuard } from '@/components/layout/auth-guard';
import { ResourceEditDialog } from '@/components/resources/resource-edit-dialog';
import { ResourcePreviewDialog } from '@/components/resources/resource-preview-dialog';
import { ResourceReplaceFileDialog } from '@/components/resources/resource-replace-file-dialog';
import { ResourceUploadDialog } from '@/components/resources/resource-upload-dialog';
import { ResourcesTable } from '@/components/resources/resources-table';
import { Button } from '@/components/ui/button';
import { useDepartmentsQuery } from '@/hooks/use-academic';
import { useDebounce } from '@/hooks/use-debounce';
import {
  resourceKeys,
  useCategoriesQuery,
  useDeleteResourceMutation,
  useResourcesQuery,
  useRetryConversionMutation,
  useSetResourceStatusMutation,
} from '@/hooks/use-resources';
import { useUrlTableState } from '@/hooks/use-url-table-state';
import { normalizeApiError } from '@/lib/api-client';
import { useAuth } from '@/providers/auth-provider';
import {
  ConversionStatus,
  ResourceItem,
  ResourceStatus,
} from '@/types/resources';

function ResourcesContent() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { page, search, getParam, setParam, setPage, setSearch } =
    useUrlTableState();

  const departmentId = getParam('departmentId');
  const categoryId = getParam('categoryId');
  const status = getParam('status') as ResourceStatus | '';
  const semesterParam = getParam('semester');
  const conversionStatus = getParam('conversionStatus') as
    | ConversionStatus
    | '';

  const semester = semesterParam ? Number.parseInt(semesterParam, 10) : undefined;

  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebounce(searchInput, 350);

  useEffect(() => {
    if (debouncedSearch !== search) {
      setSearch(debouncedSearch);
    }
  }, [debouncedSearch, search, setSearch]);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [editingResource, setEditingResource] = useState<ResourceItem | null>(
    null,
  );
  const [replaceTarget, setReplaceTarget] = useState<ResourceItem | null>(null);
  const [previewTarget, setPreviewTarget] = useState<ResourceItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ResourceItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const categoriesQuery = useCategoriesQuery({ page: 1, limit: 100 });
  const departmentsQuery = useDepartmentsQuery({
    page: 1,
    limit: 100,
    facultyId: user?.role === 'ADMIN' ? (user.facultyId ?? undefined) : undefined,
  });

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categoriesQuery.data?.data ?? []) {
      map.set(c.id, c.name);
    }
    return map;
  }, [categoriesQuery.data]);

  const departmentMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const d of departmentsQuery.data?.data ?? []) {
      map.set(d.id, d.name);
    }
    return map;
  }, [departmentsQuery.data]);

  const resourcesQuery = useResourcesQuery({
    page,
    limit: 10,
    search: search || undefined,
    departmentId: departmentId || undefined,
    categoryId: categoryId || undefined,
    status: status || undefined,
    semester: Number.isFinite(semester) ? semester : undefined,
    conversionStatus: conversionStatus || undefined,
  });

  const setStatusMutation = useSetResourceStatusMutation();
  const retryMutation = useRetryConversionMutation();
  const deleteMutation = useDeleteResourceMutation();

  const handleActionError = async (error: unknown) => {
    const apiErr = normalizeApiError(error);
    toast.error(apiErr.messages[0]);
    if (apiErr.statusCode === 403 || apiErr.statusCode === 404) {
      await queryClient.invalidateQueries({ queryKey: resourceKeys.resources });
    }
  };

  const handleTogglePublish = async (resource: ResourceItem) => {
    const nextStatus: ResourceStatus =
      resource.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    try {
      await setStatusMutation.mutateAsync({
        id: resource.id,
        status: nextStatus,
      });
      toast.success(
        nextStatus === 'PUBLISHED'
          ? 'Resource published'
          : 'Resource unpublished',
      );
    } catch (error) {
      await handleActionError(error);
    }
  };

  const handleRetryConversion = async (resource: ResourceItem) => {
    try {
      await retryMutation.mutateAsync(resource.id);
      toast.success('Conversion re-queued');
    } catch (error) {
      await handleActionError(error);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError(null);
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
      toast.success('Resource deleted');
    } catch (error) {
      const apiErr = normalizeApiError(error);
      if (apiErr.statusCode === 403 || apiErr.statusCode === 404) {
        toast.error(apiErr.messages[0]);
        await queryClient.invalidateQueries({
          queryKey: resourceKeys.resources,
        });
        setDeleteTarget(null);
        return;
      }
      setDeleteError(apiErr.messages.join(' '));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Resources"
        description="Upload, convert, publish, and manage academic study resources."
        actions={
          <Button type="button" onClick={() => setUploadOpen(true)}>
            <Plus className="h-4 w-4" />
            Upload Resource
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by title..."
            className="flex h-9 w-full rounded-md border border-input bg-background py-2 pr-3 pl-9 text-sm"
          />
        </div>

        <DepartmentAsyncSelect
          value={departmentId}
          onChange={(val) => setParam('departmentId', val || null)}
          facultyId={
            user?.role === 'ADMIN' ? (user.facultyId ?? undefined) : undefined
          }
          placeholder="All departments"
        />

        <select
          value={categoryId}
          onChange={(e) => setParam('categoryId', e.target.value || null)}
          aria-label="Filter by category"
          className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">All categories</option>
          {(categoriesQuery.data?.data ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => setParam('status', e.target.value || null)}
          aria-label="Filter by publication status"
          className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">All statuses</option>
          <option value="DRAFT">DRAFT</option>
          <option value="PUBLISHED">PUBLISHED</option>
        </select>

        <select
          value={conversionStatus}
          onChange={(e) => setParam('conversionStatus', e.target.value || null)}
          aria-label="Filter by conversion status"
          className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">All conversions</option>
          <option value="NOT_REQUIRED">NOT_REQUIRED</option>
          <option value="PENDING">PENDING</option>
          <option value="PROCESSING">PROCESSING</option>
          <option value="READY">READY</option>
          <option value="FAILED">FAILED</option>
        </select>
      </div>

      <ResourcesTable
        data={resourcesQuery.data?.data ?? []}
        meta={resourcesQuery.data?.meta}
        isLoading={resourcesQuery.isLoading}
        error={resourcesQuery.error}
        onRetryQuery={() => void resourcesQuery.refetch()}
        onPageChange={setPage}
        categoryMap={categoryMap}
        departmentMap={departmentMap}
        onPreview={setPreviewTarget}
        onEdit={setEditingResource}
        onReplaceFile={setReplaceTarget}
        onTogglePublish={(r) => void handleTogglePublish(r)}
        onRetryConversion={(r) => void handleRetryConversion(r)}
        onDelete={(r) => {
          setDeleteError(null);
          setDeleteTarget(r);
        }}
        emptyAction={
          !search && !departmentId && !categoryId && !status && !conversionStatus ? (
            <Button
              type="button"
              size="sm"
              onClick={() => setUploadOpen(true)}
            >
              <Plus className="h-4 w-4" />
              Upload Resource
            </Button>
          ) : undefined
        }
      />

      <ResourceUploadDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        defaultDepartmentId={departmentId || undefined}
      />

      <ResourceEditDialog
        resource={editingResource}
        departmentName={
          editingResource
            ? departmentMap.get(editingResource.departmentId)
            : undefined
        }
        onOpenChange={(open) => !open && setEditingResource(null)}
      />

      <ResourceReplaceFileDialog
        resource={replaceTarget}
        onOpenChange={(open) => !open && setReplaceTarget(null)}
      />

      <ResourcePreviewDialog
        resource={previewTarget}
        onOpenChange={(open) => !open && setPreviewTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
            setDeleteError(null);
          }
        }}
        title="Delete Resource"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? Historical access logs are retained, and stored files will be removed.`}
        confirmLabel="Delete Resource"
        variant="destructive"
        isLoading={deleteMutation.isPending}
        errorMessage={deleteError}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export default function ResourcesPage() {
  return (
    <AuthGuard allowedRoles={['SUPER_ADMIN', 'ADMIN']}>
      <Suspense fallback={null}>
        <ResourcesContent />
      </Suspense>
    </AuthGuard>
  );
}
