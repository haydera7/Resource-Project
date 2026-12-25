'use client';

import {
  AlertCircle,
  Eye,
  FileImage,
  FileText,
  Pencil,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import { ReactNode } from 'react';
import { DataTable, DataTableColumn } from '@/components/common/data-table';
import { StatusBadge, StatusTone } from '@/components/common/status-badge';
import { Button } from '@/components/ui/button';
import { FileKind, formatBytes } from '@/config/resource-files';
import { EXAM_TYPE_LABELS, formatExamYear } from '@/lib/exam-helpers';
import { PaginationMeta } from '@/types/api';
import { ExaminationItem, ExaminationType } from '@/types/examinations';
import { ConversionStatus } from '@/types/resources';

export interface ExaminationsTableProps {
  data: ExaminationItem[];
  meta?: PaginationMeta;
  isLoading: boolean;
  error?: unknown;
  onRetryQuery: () => void;
  onPageChange: (page: number) => void;
  departmentMap: Map<string, string>;
  onPreview: (exam: ExaminationItem) => void;
  onEdit: (exam: ExaminationItem) => void;
  onReplaceFile: (exam: ExaminationItem) => void;
  onRetryConversion: (exam: ExaminationItem) => void;
  onDelete: (exam: ExaminationItem) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
}

const FILE_KIND_ICON: Record<FileKind, typeof FileText> = {
  DOCUMENT: FileText,
  PRESENTATION: FileText,
  VIDEO: FileText,
  IMAGE: FileImage,
};

const TYPE_TONE: Record<ExaminationType, StatusTone> = {
  MIDTERM: 'info',
  FINAL: 'warning',
  SUPPLEMENTARY: 'danger',
  QUIZ: 'neutral',
  OTHER: 'neutral',
};

function getAvailabilityBadge(status: ConversionStatus): {
  label: string;
  tone: StatusTone;
} {
  switch (status) {
    case 'READY':
    case 'NOT_REQUIRED':
      return { label: 'Available', tone: 'success' };
    case 'PENDING':
      return { label: 'Processing', tone: 'warning' };
    case 'PROCESSING':
      return { label: 'Processing', tone: 'info' };
    case 'FAILED':
      return { label: 'Failed', tone: 'danger' };
  }
}

export function isExamAvailable(exam: ExaminationItem): boolean {
  return (
    exam.conversionStatus === 'READY' ||
    exam.conversionStatus === 'NOT_REQUIRED'
  );
}

export function ExaminationsTable({
  data,
  meta,
  isLoading,
  error,
  onRetryQuery,
  onPageChange,
  departmentMap,
  onPreview,
  onEdit,
  onReplaceFile,
  onRetryConversion,
  onDelete,
  emptyTitle = 'No examinations found',
  emptyDescription = 'Upload a past examination paper to make it available to students.',
  emptyAction,
}: ExaminationsTableProps) {
  const columns: DataTableColumn<ExaminationItem>[] = [
    {
      key: 'title',
      header: 'Examination',
      cell: (row) => {
        const KindIcon = FILE_KIND_ICON[row.fileKind] ?? FileText;
        return (
          <div className="flex items-start gap-2.5">
            <KindIcon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0">
              <p className="truncate font-medium">{row.title}</p>
              <p className="truncate text-xs text-muted-foreground">
                {row.originalName} · {formatBytes(row.originalSizeBytes)}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'course',
      header: 'Course',
      cell: (row) => {
        const code = row.course?.code ?? row.courseCode;
        const name = row.course?.name ?? row.courseName;
        if (!code && !name) return row.courseId;
        return (
          <div className="min-w-0">
            {code && <p className="font-mono text-xs font-medium">{code}</p>}
            {name && (
              <p className="truncate text-xs text-muted-foreground">{name}</p>
            )}
          </div>
        );
      },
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
      key: 'year',
      header: 'Year',
      cell: (row) => formatExamYear(row.year),
    },
    {
      key: 'type',
      header: 'Type',
      cell: (row) => (
        <StatusBadge
          label={EXAM_TYPE_LABELS[row.type]}
          tone={TYPE_TONE[row.type]}
        />
      ),
    },
    {
      key: 'semester',
      header: 'Semester',
      cell: (row) => (row.semester ? `Sem ${row.semester}` : '—'),
    },
    {
      key: 'availability',
      header: 'Availability',
      cell: (row) => {
        const badge = getAvailabilityBadge(row.conversionStatus);
        return (
          <div className="space-y-1">
            <StatusBadge label={badge.label} tone={badge.tone} />
            {row.conversionStatus === 'FAILED' && row.conversionError && (
              <p
                className="flex items-center gap-1 text-xs text-destructive"
                title={row.conversionError}
              >
                <AlertCircle className="h-3 w-3 shrink-0" />
                <span className="max-w-[160px] truncate">
                  {row.conversionError}
                </span>
              </p>
            )}
          </div>
        );
      },
    },
    {
      key: 'uploader',
      header: 'Uploader',
      cell: (row) => (
        <span className="text-xs text-muted-foreground">
          {row.uploader?.fullName ?? row.uploaderId.slice(0, 8)}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Uploaded',
      cell: (row) => (
        <span className="text-xs text-muted-foreground">
          {new Date(row.createdAt).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      cell: (row) => {
        const available = isExamAvailable(row);
        return (
          <div className="flex items-center justify-end gap-1">
            <Button
              variant="ghost"
              size="icon"
              title={
                available
                  ? 'Preview examination'
                  : 'Preview available once conversion finishes'
              }
              aria-label={`Preview ${row.title}`}
              disabled={!available}
              onClick={() => onPreview(row)}
            >
              <Eye className="h-4 w-4" />
            </Button>

            {row.conversionStatus === 'FAILED' && (
              <Button
                variant="ghost"
                size="icon"
                title="Retry conversion"
                aria-label={`Retry conversion for ${row.title}`}
                onClick={() => onRetryConversion(row)}
              >
                <RefreshCw className="h-4 w-4 text-amber-600" />
              </Button>
            )}

            <Button
              variant="ghost"
              size="icon"
              title="Edit metadata"
              aria-label={`Edit ${row.title}`}
              onClick={() => onEdit(row)}
            >
              <Pencil className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              title="Replace file"
              aria-label={`Replace file for ${row.title}`}
              onClick={() => onReplaceFile(row)}
            >
              <Upload className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              title="Delete examination"
              aria-label={`Delete ${row.title}`}
              onClick={() => onDelete(row)}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      meta={meta}
      getRowKey={(row) => row.id}
      isLoading={isLoading}
      error={error}
      onRetry={onRetryQuery}
      onPageChange={onPageChange}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      emptyAction={emptyAction}
    />
  );
}
