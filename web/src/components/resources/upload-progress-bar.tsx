'use client';

import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatBytes } from '@/config/resource-files';

export interface UploadProgressState {
  percentage: number;
  loadedBytes: number;
  totalBytes: number;
  bytesPerSecond: number;
}

export interface UploadProgressBarProps {
  progress: UploadProgressState;
  onCancel?: () => void;
}

export function UploadProgressBar({
  progress,
  onCancel,
}: UploadProgressBarProps) {
  const remainingBytes = Math.max(0, progress.totalBytes - progress.loadedBytes);
  const etaSeconds =
    progress.bytesPerSecond > 0
      ? Math.ceil(remainingBytes / progress.bytesPerSecond)
      : null;

  return (
    <div className="space-y-2 rounded-md border bg-muted/40 p-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium">
          Uploading... {progress.percentage}%
        </span>
        <div className="flex items-center gap-2 text-muted-foreground">
          {progress.bytesPerSecond > 0 && (
            <span>{formatBytes(progress.bytesPerSecond)}/s</span>
          )}
          {etaSeconds !== null && etaSeconds > 0 && (
            <span>~{etaSeconds}s left</span>
          )}
          {onCancel && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-xs text-destructive"
              onClick={onCancel}
            >
              <X className="mr-1 h-3 w-3" />
              Cancel
            </Button>
          )}
        </div>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full bg-primary transition-all duration-150"
          style={{ width: `${progress.percentage}%` }}
        />
      </div>
    </div>
  );
}
