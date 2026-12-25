'use client';

import { BarChart3, RefreshCw, Table2 } from 'lucide-react';
import { ReactNode, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ApiError } from '@/types/api';

export interface ChartCardProps {
  title: string;
  description?: string;
  summaryText: string;
  isLoading?: boolean;
  isError?: boolean;
  error?: unknown;
  onRetry?: () => void;
  isEmpty?: boolean;
  emptyMessage?: string;
  children: ReactNode;
  tableView?: ReactNode;
}

function getReadableErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.statusCode === 403) {
      return 'You do not have permission to view this report section.';
    }
    if (error.statusCode === 404) {
      return 'The requested report data was not found.';
    }
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Unable to load this section.';
}

export function ChartCard({
  title,
  description,
  summaryText,
  isLoading = false,
  isError = false,
  error,
  onRetry,
  isEmpty = false,
  emptyMessage = 'No data recorded for this period.',
  children,
  tableView,
}: ChartCardProps) {
  const [showTable, setShowTable] = useState(false);

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-3">
        <div className="space-y-1">
          <CardTitle className="text-base">{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        {tableView && !isLoading && !isError && !isEmpty && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowTable((prev) => !prev)}
            aria-pressed={showTable}
          >
            {showTable ? (
              <>
                <BarChart3 className="mr-1.5 h-3.5 w-3.5" />
                Chart
              </>
            ) : (
              <>
                <Table2 className="mr-1.5 h-3.5 w-3.5" />
                Table
              </>
            )}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2" aria-label={`Loading ${title}`}>
            <Skeleton className="h-56 w-full" />
          </div>
        ) : isError ? (
          <div
            role="alert"
            className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-md border border-destructive/30 bg-destructive/5 p-4 text-center"
          >
            <p className="text-sm font-medium text-destructive">
              {getReadableErrorMessage(error)}
            </p>
            {onRetry && (
              <Button type="button" variant="outline" size="sm" onClick={onRetry}>
                <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                Retry
              </Button>
            )}
          </div>
        ) : isEmpty ? (
          <div className="flex min-h-48 items-center justify-center rounded-md border border-dashed p-6 text-center">
            <p className="text-sm text-muted-foreground">{emptyMessage}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {showTable && tableView ? (
              tableView
            ) : (
              <div role="img" aria-label={summaryText}>
                {children}
              </div>
            )}
            <p className="text-xs text-muted-foreground">{summaryText}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
