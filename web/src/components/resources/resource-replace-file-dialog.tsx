'use client';

import { useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { AlertCircle, AlertTriangle, FileUp, RotateCcw } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  ACCEPTED_RESOURCE_EXTENSIONS,
  formatBytes,
  validateResourceFile,
} from '@/config/resource-files';
import { resourceKeys } from '@/hooks/use-resources';
import { normalizeApiError } from '@/lib/api-client';
import { resourcesService } from '@/services/resources.service';
import { ResourceItem } from '@/types/resources';
import {
  UploadProgressBar,
  UploadProgressState,
} from './upload-progress-bar';

export interface ResourceReplaceFileDialogProps {
  resource: ResourceItem | null;
  onOpenChange: (open: boolean) => void;
}

export function ResourceReplaceFileDialog({
  resource,
  onOpenChange,
}: ResourceReplaceFileDialogProps) {
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [canRetry, setCanRetry] = useState(false);
  const [progress, setProgress] = useState<UploadProgressState | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const startTimeRef = useRef<number>(0);

  const handleClose = (nextOpen: boolean) => {
    if (isUploading) return;
    if (!nextOpen) {
      setSelectedFile(null);
      setErrorMsg(null);
      setProgress(null);
      setCanRetry(false);
    }
    onOpenChange(nextOpen);
  };

  const handleFilePick = (file: File | undefined) => {
    setCanRetry(false);
    if (!file) return;
    const validation = validateResourceFile(file);
    if (!validation.valid) {
      setSelectedFile(null);
      setErrorMsg(validation.error ?? 'Invalid file');
      return;
    }
    setErrorMsg(null);
    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!resource) return;
    if (!selectedFile) {
      setErrorMsg('Please select a replacement file.');
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    startTimeRef.current = Date.now();
    setIsUploading(true);
    setCanRetry(false);
    setErrorMsg(null);
    setProgress({
      percentage: 0,
      loadedBytes: 0,
      totalBytes: selectedFile.size,
      bytesPerSecond: 0,
    });

    try {
      await resourcesService.replaceFile(resource.id, selectedFile, {
        signal: controller.signal,
        onProgress: (event) => {
          const loaded = event.loaded;
          const total = event.total ?? selectedFile.size;
          const elapsed = Math.max(0.1, (Date.now() - startTimeRef.current) / 1000);
          setProgress({
            percentage: total > 0 ? Math.min(100, Math.round((loaded / total) * 100)) : 0,
            loadedBytes: loaded,
            totalBytes: total,
            bytesPerSecond: loaded / elapsed,
          });
        },
      });

      await queryClient.invalidateQueries({ queryKey: resourceKeys.resources });
      toast.success('Resource file replaced');
      setIsUploading(false);
      handleClose(false);
    } catch (error) {
      setIsUploading(false);
      setProgress(null);
      if (axios.isCancel(error)) {
        setErrorMsg('Upload cancelled.');
        setCanRetry(true);
        return;
      }
      const apiErr = normalizeApiError(error);
      if (apiErr.statusCode === 403 || apiErr.statusCode === 404) {
        toast.error(apiErr.messages[0]);
        await queryClient.invalidateQueries({
          queryKey: resourceKeys.resources,
        });
        handleClose(false);
        return;
      }
      setErrorMsg(apiErr.messages[0]);
      setCanRetry(true);
    } finally {
      abortRef.current = null;
    }
  };

  return (
    <Dialog open={Boolean(resource)} onOpenChange={handleClose}>
      <DialogHeader>
        <DialogTitle>Replace Resource File</DialogTitle>
        <DialogDescription>
          Replacing file for <strong>{resource?.title}</strong>.
        </DialogDescription>
      </DialogHeader>

      <div className="mt-4 space-y-4">
        <div className="flex items-start gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Old stored files will be deleted. If the new file requires
            conversion, the resource will revert to <strong>DRAFT</strong> and
            students will see the new file only after conversion finishes and it
            is republished.
          </span>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start justify-between gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
            {canRetry && !isUploading && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-6 px-2 text-xs"
                onClick={() => void handleUpload()}
              >
                <RotateCcw className="mr-1 h-3 w-3" />
                Retry
              </Button>
            )}
          </div>
        )}

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-input bg-muted/30 p-4 text-center hover:bg-muted/50">
          <FileUp className="mb-1.5 h-6 w-6 text-muted-foreground" />
          <span className="text-xs font-medium">
            {selectedFile
              ? `${selectedFile.name} (${formatBytes(selectedFile.size)})`
              : 'Click to choose replacement file'}
          </span>
          <input
            type="file"
            accept={ACCEPTED_RESOURCE_EXTENSIONS}
            disabled={isUploading}
            className="hidden"
            onChange={(e) => handleFilePick(e.target.files?.[0])}
          />
        </label>

        {progress && (
          <UploadProgressBar
            progress={progress}
            onCancel={() => abortRef.current?.abort()}
          />
        )}
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={isUploading}
          onClick={() => handleClose(false)}
        >
          Cancel
        </Button>
        <Button
          type="button"
          disabled={isUploading || !selectedFile}
          onClick={() => void handleUpload()}
        >
          {isUploading ? 'Uploading...' : 'Replace File'}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
