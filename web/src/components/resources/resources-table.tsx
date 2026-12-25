'use client';

import {
  AlertCircle,
  Eye,
  FileImage,
  FileText,
  FileVideo,
  Globe,
  GlobeLock,
  Pencil,
  Presentation,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import { ReactNode } from 'react';
import { DataTable, DataTableColumn } from '@/components/common/data-table';
import { StatusBadge, StatusTone } from '@/components/common/status-badge';
import { Button } from '@/components/ui/button';
import { FileKind, formatBytes } from '@/config/resource-files';
import { PaginationMeta } from '@/types/api';
import { ConversionStatus, ResourceItem } from '@/types/resources';

export interface ResourcesTableProps {
  data: ResourceItem[];
  meta?: PaginationMeta;
  isLoading: boolean;
  error?: unknown;
  onRetryQuery: () => void;
  onPageChange: (page: number) => void;
  categoryMap: Map<string, string>;
  departmentMap: Map<string, string>;
  onPreview: (resource: ResourceItem) => void;
  onEdit: (resource: ResourceItem) => void;
  onReplaceFile: (resource: ResourceItem) => void;
  onTogglePublish: (resource: ResourceItem) => void;
  onRetryConversion: (resource: ResourceItem) => void;
  onDelete: (resource: ResourceItem) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
}

const FILE_KIND_ICON: Record<FileKind, typeof FileText> = {
  DOCUMENT: FileText,
  PRESENTATION: Presentation,
  VIDEO: FileVideo,
  IMAGE: FileImage,
};

const CONVERSION_TONE: Record<ConversionStatus, StatusTone> = {
  NOT_REQUIRED: 'neutral',
  PENDING: 'warning',
  PROCESSING: 'info',
  READY: 'success',
  FAILED: 'danger',
};

export function isPublishable(resource: ResourceItem): boolean {
  return (
    resource.conversionStatus === 'READY' ||
    resource.conversionStatus === 'NOT_REQUIRED'
  );
}

export function ResourcesTable({
  data,
  meta,
  isLoading,
  error,
  onRetryQuery,
  onPageChange,
  categoryMap,
  departmentMap,
  onPreview,
  onEdit,
  onReplaceFile,
  onTogglePublish,
  onRetryConversion,
  onDelete,
  emptyTitle = 'No resources found',
  emptyDescription = 'Upload a resource to make it available to students.',
  emptyAction,
}: ResourcesTableProps) {
  const columns: DataTableColumn<ResourceItem>[] = [
    {
      key: 'title',
      header: 'Resource',
      cell: (row) => {
        const KindIcon = FILE_KIND_ICON[row.fileKind];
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
      key: 'category',
      header: 'Category',
      cell: (row) =>
        row.category?.name ?? categoryMap.get(row.categoryId) ?? row.categoryId,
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
      key: 'semester',
      header: 'Sem',
      cell: (row) => (row.semester ? `Sem ${row.semester}` : '—'),
    },
    {
      key: 'conversion',
      header: 'Conversion',
      cell: (row) => (
        <div className="flex items-center gap-1.5">
          <StatusBadge
            label={row.conversionStatus}
            tone={CONVERSION_TONE[row.conversionStatus]}
          />
          {row.conversionStatus === 'FAILED' && row.conversionError && (
            <span title={row.conversionError} className="text-destructive">
              <AlertCircle className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (row) => (
        <StatusBadge
          label={row.status}
          tone={row.status === 'PUBLISHED' ? 'success' : 'neutral'}
        />
      ),
    },
    {
      key: 'createdAt',
      header: 'Uploaded',
      cell: (row) => new Date(row.createdAt).toLocaleDateString(),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      cell: (row) => {
        const canPublish = isPublishable(row);
        const isPublished = row.status === 'PUBLISHED';

        return (
          <div className="flex justify-end gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={!canPublish}
              title={
                canPublish
                  ? 'Preview resource'
                  : 'Preview available once conversion is READY'
              }
              onClick={() => onPreview(row)}
            >
              <Eye className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="Edit metadata"
              onClick={() => onEdit(row)}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="Replace file"
              onClick={() => onReplaceFile(row)}
            >
              <Upload className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={!isPublished && !canPublish}
              aria-label={isPublished ? 'Unpublish resource' : 'Publish resource'}
              title={
                !isPublished && !canPublish
                  ? 'Cannot publish until conversion is READY'
                  : isPublished
                    ? 'Unpublish resource'
                    : 'Publish resource'
              }
              onClick={() => onTogglePublish(row)}
            >
              {isPublished ? (
                <GlobeLock className="h-4 w-4 text-amber-600" />
              ) : (
                <Globe className="h-4 w-4 text-emerald-600" />
              )}
            </Button>
            {row.conversionStatus === 'FAILED' && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                title="Retry conversion"
                onClick={() => onRetryConversion(row)}
              >
                <RefreshCw className="h-4 w-4 text-blue-600" />
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="Delete resource"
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
