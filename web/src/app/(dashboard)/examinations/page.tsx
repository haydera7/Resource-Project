'use client';

import { useQueryClient } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { CourseAsyncSelect } from '@/components/academic/course-async-select';
import { DepartmentAsyncSelect } from '@/components/academic/department-async-select';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { PageHeader } from '@/components/common/page-header';
import { ExaminationEditDialog } from '@/components/examinations/examination-edit-dialog';
import { ExaminationReplaceFileDialog } from '@/components/examinations/examination-replace-file-dialog';
import { ExaminationUploadDialog } from '@/components/examinations/examination-upload-dialog';
import { ExaminationsTable } from '@/components/examinations/examinations-table';
import { AuthGuard } from '@/components/layout/auth-guard';
import { ResourcePreviewDialog } from '@/components/resources/resource-preview-dialog';
import { Button } from '@/components/ui/button';
import { useDepartmentsQuery } from '@/hooks/use-academic';
import { useDebounce } from '@/hooks/use-debounce';
import {
  examinationKeys,
  useDeleteExaminationMutation,
  useExaminationsQuery,
  useRetryExaminationConversionMutation,
} from '@/hooks/use-examinations';
import { useUrlTableState } from '@/hooks/use-url-table-state';
import { normalizeApiError } from '@/lib/api-client';
import { EXAM_TYPE_LABELS } from '@/lib/exam-helpers';
import { useAuth } from '@/providers/auth-provider';
import { examinationsService } from '@/services/examinations.service';
import { ExaminationItem, ExaminationType } from '@/types/examinations';
import { ConversionStatus } from '@/types/resources';

const EXAM_TYPES: ExaminationType[] = [
  'MIDTERM',
  'FINAL',
  'SUPPLEMENTARY',
  'QUIZ',
  'OTHER',
];

function ExaminationsContent() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { page, search, getParam, setParam, setPage, setSearch } =
    useUrlTableState();

  const departmentId = getParam('departmentId');
  const courseId = getParam('courseId');
  const yearParam = getParam('year');
  const type = getParam('type') as ExaminationType | '';
  const semesterParam = getParam('semester');
  const conversionStatus = getParam('conversionStatus') as
    | ConversionStatus
    | '';

  const year = yearParam ? Number.parseInt(yearParam, 10) : undefined;
  const semester = semesterParam ? Number.parseInt(semesterParam, 10) : undefined;

  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebounce(searchInput, 350);

  useEffect(() => {
    if (debouncedSearch !== search) {
      setSearch(debouncedSearch);
    }
  }, [debouncedSearch, search, setSearch]);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<ExaminationItem | null>(null);
  const [replaceTarget, setReplaceTarget] = useState<ExaminationItem | null>(
    null,
  );
  const [previewTarget, setPreviewTarget] = useState<ExaminationItem | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<ExaminationItem | null>(
    null,
  );
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const departmentsQuery = useDepartmentsQuery({
    page: 1,
    limit: 100,
    facultyId:
      user?.role === 'ADMIN' ? (user.facultyId ?? undefined) : undefined,
  });

  const departmentMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const d of departmentsQuery.data?.data ?? []) {
      map.set(d.id, d.name);
    }
    return map;
  }, [departmentsQuery.data]);

  const examsQuery = useExaminationsQuery({
    page,
    limit: 10,
    search: search || undefined,
    departmentId: departmentId || undefined,
    courseId: courseId || undefined,
    year: Number.isFinite(year) ? year : undefined,
    type: type || undefined,
    semester: Number.isFinite(semester) ? semester : undefined,
    conversionStatus: conversionStatus || undefined,
  });

  const retryMutation = useRetryExaminationConversionMutation();
  const deleteMutation = useDeleteExaminationMutation();

  const handleActionError = async (error: unknown) => {
    const apiErr = normalizeApiError(error);
    toast.error(apiErr.messages[0]);
    if (apiErr.statusCode === 403 || apiErr.statusCode === 404) {
      await queryClient.invalidateQueries({ queryKey: examinationKeys.all });
    }
  };

  const handleRetryConversion = async (exam: ExaminationItem) => {
    try {
      await retryMutation.mutateAsync(exam.id);
      toast.success('Conversion re-queued');
    } catch (error) {
      await handleActionError(error);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError(null);
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(`"${deleteTarget.title}" deleted`);
      setDeleteTarget(null);
    } catch (error) {
      const apiErr = normalizeApiError(error);
      setDeleteError(apiErr.messages[0]);
      if (apiErr.statusCode === 403 || apiErr.statusCode === 404) {
        await queryClient.invalidateQueries({ queryKey: examinationKeys.all });
      }
    }
  };

  const hasFilters = Boolean(
    search ||
      departmentId ||
      courseId ||
      yearParam ||
      type ||
      semesterParam ||
      conversionStatus,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Examinations"
        description={
          user?.role === 'ADMIN'
            ? 'Upload and manage past examination papers for your assigned faculty.'
            : 'Upload and manage past examination papers across all faculties.'
        }
        actions={
          <Button onClick={() => setUploadOpen(true)}>
            <Plus className="mr-1.5 h-4 w-4" />
            Upload Examination
          </Button>
        }
      />

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search title or course..."
            aria-label="Search examinations"
            className="flex h-9 w-full rounded-md border bg-background pl-9 pr-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <DepartmentAsyncSelect
          value={departmentId}
          onChange={(val) => {
            setParam('departmentId', val || null);
            if (courseId) {
              setParam('courseId', null);
            }
          }}
          facultyId={
            user?.role === 'ADMIN' ? (user.facultyId ?? undefined) : undefined
          }
          placeholder="All departments"
        />

        <CourseAsyncSelect
          value={courseId}
          onChange={(val) => setParam('courseId', val || null)}
          departmentId={departmentId || undefined}
          placeholder={
            departmentId ? 'All courses' : 'Select department for courses'
          }
        />

        <input
          type="number"
          min={1900}
          max={2100}
          value={yearParam}
          onChange={(e) => setParam('year', e.target.value || null)}
          placeholder="Filter by year (e.g. 2025)"
          aria-label="Filter by year"
          className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />

        <select
          aria-label="Filter by exam type"
          value={type}
          onChange={(e) => setParam('type', e.target.value || null)}
          className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">All exam types</option>
          {EXAM_TYPES.map((t) => (
            <option key={t} value={t}>
              {EXAM_TYPE_LABELS[t]}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by semester"
          value={semesterParam}
          onChange={(e) => setParam('semester', e.target.value || null)}
          className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">All semesters</option>
          {[1, 2, 3, 4].map((s) => (
            <option key={s} value={String(s)}>
              Semester {s}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by availability"
          value={conversionStatus}
          onChange={(e) =>
            setParam('conversionStatus', e.target.value || null)
          }
          className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">All conversion states</option>
          <option value="NOT_REQUIRED">Ready (No conversion)</option>
          <option value="PENDING">Pending</option>
          <option value="PROCESSING">Processing</option>
          <option value="READY">Converted (Available)</option>
          <option value="FAILED">Failed</option>
        </select>

        {hasFilters && (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setSearchInput('');
              setSearch('');
              setParam('departmentId', null);
              setParam('courseId', null);
              setParam('year', null);
              setParam('type', null);
              setParam('semester', null);
              setParam('conversionStatus', null);
            }}
          >
            Clear filters
          </Button>
        )}
      </div>

      <ExaminationsTable
        data={examsQuery.data?.data ?? []}
        meta={examsQuery.data?.meta}
        isLoading={examsQuery.isLoading}
        error={examsQuery.error}
        onRetryQuery={() => void examsQuery.refetch()}
        onPageChange={setPage}
        departmentMap={departmentMap}
        onPreview={setPreviewTarget}
        onEdit={setEditingExam}
        onReplaceFile={setReplaceTarget}
        onRetryConversion={(e) => void handleRetryConversion(e)}
        onDelete={(e) => {
          setDeleteError(null);
          setDeleteTarget(e);
        }}
        emptyTitle={
          hasFilters
            ? 'No examinations match your filters'
            : 'No examinations yet'
        }
        emptyDescription={
          hasFilters
            ? 'Try adjusting or clearing your search and filters.'
            : 'Upload your first past examination paper for students.'
        }
        emptyAction={
          !hasFilters ? (
            <Button size="sm" onClick={() => setUploadOpen(true)}>
              <Plus className="mr-1.5 h-4 w-4" />
              Upload Examination
            </Button>
          ) : undefined
        }
      />

      <ExaminationUploadDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        defaultDepartmentId={departmentId || undefined}
      />

      <ExaminationEditDialog
        examination={editingExam}
        departmentName={
          editingExam ? departmentMap.get(editingExam.departmentId) : undefined
        }
        onOpenChange={(open) => {
          if (!open) setEditingExam(null);
        }}
      />

      <ExaminationReplaceFileDialog
        examination={replaceTarget}
        onOpenChange={(open) => {
          if (!open) setReplaceTarget(null);
        }}
      />

      <ResourcePreviewDialog
        resource={previewTarget}
        fetchPreviewUrl={examinationsService.getPreviewUrl}
        queryKeyPrefix="examinations"
        onOpenChange={(open) => {
          if (!open) setPreviewTarget(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
            setDeleteError(null);
          }
        }}
        title="Delete Examination"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? Students will no longer be able to access it.`}
        confirmLabel="Delete"
        variant="destructive"
        isLoading={deleteMutation.isPending}
        errorMessage={deleteError}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default function ExaminationsPage() {
  return (
    <AuthGuard allowedRoles={['SUPER_ADMIN', 'ADMIN']}>
      <Suspense
        fallback={
          <div className="p-6 text-sm text-muted-foreground">Loading...</div>
        }
      >
        <ExaminationsContent />
      </Suspense>
    </AuthGuard>
  );
}
