'use client';

import { useQuery } from '@tanstack/react-query';
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { normalizeApiError } from '@/lib/api-client';
import { resourcesService } from '@/services/resources.service';
import { ResourcePreviewUrl } from '@/types/resources';

export interface PreviewTarget {
  id: string;
  title: string;
}

export interface ResourcePreviewDialogProps {
  resource: PreviewTarget | null;
  onOpenChange: (open: boolean) => void;
  fetchPreviewUrl?: (id: string) => Promise<ResourcePreviewUrl>;
  queryKeyPrefix?: string;
}

export function ResourcePreviewDialog({
  resource,
  onOpenChange,
  fetchPreviewUrl = resourcesService.getPreviewUrl,
  queryKeyPrefix = 'resources',
}: ResourcePreviewDialogProps) {
  const [expired, setExpired] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);

  const previewQuery = useQuery({
    queryKey: [queryKeyPrefix, 'preview-url', resource?.id],
    queryFn: () => fetchPreviewUrl(resource!.id),
    enabled: Boolean(resource),
    staleTime: 0,
    gcTime: 0,
  });

  const preview = previewQuery.data;

  useEffect(() => {
    if (!preview?.expiresAt) return;
    const msLeft = new Date(preview.expiresAt).getTime() - Date.now();
    if (msLeft <= 0) {
      const immediate = setTimeout(() => setExpired(true), 0);
      return () => clearTimeout(immediate);
    }
    const timer = setTimeout(() => setExpired(true), msLeft);
    return () => clearTimeout(timer);
  }, [preview?.expiresAt]);

  const handleRefresh = () => {
    setExpired(false);
    setMediaError(null);
    void previewQuery.refetch();
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setExpired(false);
      setMediaError(null);
    }
    onOpenChange(nextOpen);
  };

  const queryError = previewQuery.isError
    ? normalizeApiError(previewQuery.error).messages[0]
    : null;
  const displayError = mediaError ?? queryError;

  return (
    <Dialog open={Boolean(resource)} onOpenChange={handleOpenChange}>
      <DialogHeader>
        <DialogTitle className="truncate">{resource?.title}</DialogTitle>
        <DialogDescription>
          Short-lived inline preview (no permanent public link).
        </DialogDescription>
      </DialogHeader>

      <div className="mt-4">
        {previewQuery.isFetching ? (
          <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-md border bg-muted/30 text-sm text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>Loading preview...</span>
          </div>
        ) : displayError ? (
          <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-4 text-center">
            <AlertCircle className="h-6 w-6 text-destructive" />
            <p className="text-sm text-destructive">{displayError}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRefresh}
            >
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              Retry
            </Button>
          </div>
        ) : preview && expired ? (
          <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-md border bg-muted/30 p-4 text-center">
            <p className="text-sm text-muted-foreground">
              Preview link expired.
            </p>
            <Button type="button" size="sm" onClick={handleRefresh}>
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              Refresh Preview URL
            </Button>
          </div>
        ) : preview ? (
          <div className="overflow-hidden rounded-md border bg-black/5">
            {preview.kind === 'IMAGE' ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={preview.url}
                alt={resource?.title ?? 'Resource preview'}
                className="max-h-[60vh] w-full object-contain"
                onError={() =>
                  setMediaError(
                    'Preview URL expired or failed to load. Click Retry to request a fresh URL.',
                  )
                }
              />
            ) : preview.kind === 'VIDEO' ? (
              <video
                src={preview.url}
                controls
                controlsList="nodownload"
                className="max-h-[60vh] w-full"
                onError={() =>
                  setMediaError(
                    'Video failed to load or preview URL expired. Click Retry.',
                  )
                }
              />
            ) : (
              <iframe
                src={preview.url}
                title={resource?.title ?? 'PDF preview'}
                className="h-[60vh] w-full border-0"
              />
            )}
          </div>
        ) : null}
      </div>

      <DialogFooter>
        {resource && preview && (
          <Button type="button" variant="outline" onClick={handleRefresh}>
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            Refresh URL
          </Button>
        )}
        <Button type="button" onClick={() => handleOpenChange(false)}>
          Close
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
