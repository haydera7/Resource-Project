'use client';

import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ApiError } from '@/types/api';

export function formatReportError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.statusCode === 403) {
      return 'You do not have permission to view this report section.';
    }
    if (error.statusCode === 404) {
      return 'The requested report resource was not found.';
    }
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Failed to load this section. Please try again.';
}

export function SectionErrorCard({
  title,
  error,
  onRetry,
}: {
  title: string;
  error: unknown;
  onRetry?: () => void;
}) {
  return (
    <Card role="alert" className="border-destructive/40 bg-destructive/5">
      <CardContent className="flex flex-col items-start justify-between gap-3 py-5 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-destructive">
            {title} unavailable
          </p>
          <p className="text-sm text-muted-foreground">
            {formatReportError(error)}
          </p>
        </div>
        {onRetry && (
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            Retry
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export function KpiGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <Card key={idx}>
          <CardHeader className="pb-2">
            <Skeleton className="h-4 w-28" />
          </CardHeader>
          <CardContent className="space-y-2">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-3 w-32" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
