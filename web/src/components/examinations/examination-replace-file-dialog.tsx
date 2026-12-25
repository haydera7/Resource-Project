'use client';

import { useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { AlertCircle, AlertTriangle, FileUp, RotateCcw } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  UploadProgressBar,
  UploadProgressState,
} from '@/components/resources/upload-progress-bar';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  ACCEPTED_EXAM_EXTENSIONS,
  formatBytes,
  validateExamFile,
} from '@/config/resource-files';
import { examinationKeys } from '@/hooks/use-examinations';
import { normalizeApiError } from '@/lib/api-client';
import { examinationsService } from '@/services/examinations.service';
import { ExaminationItem } from '@/types/examinations';

export interface ExaminationReplaceFileDialogProps {
  examination: ExaminationItem | null;
  onOpenChange: (open: boolean) => void;
}

export function ExaminationReplaceFileDialog({
  examination,
  onOpenChange,
}: ExaminationReplaceFileDialogProps) {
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
    const validation = validateExamFile(file);
    if (!validation.valid) {
      setSelectedFile(null);
      setErrorMsg(validation.error ?? 'Invalid file');
      return;
    }
    setErrorMsg(null);
    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!examination) return;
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
      await examinationsService.replaceFile(examination.id, selectedFile, {
        signal: controller.signal,
        onProgress: (event) => {
          const loaded = event.loaded;
          const total = event.total ?? selectedFile.size;
          const elapsed = Math.max(
            0.1,
            (Date.now() - startTimeRef.current) / 1000,
          );
          setProgress({
            percentage:
              total > 0 ? Math.min(100, Math.round((loaded / total) * 100)) : 0,
            loadedBytes: loaded,
            totalBytes: total,
            bytesPerSecond: loaded / elapsed,
          });
        },
      });

      await queryClient.invalidateQueries({ queryKey: examinationKeys.all });
      toast.success('Examination file replaced');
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
          queryKey: examinationKeys.all,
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
    <Dialog open={Boolean(examination)} onOpenChange={handleClose}>
      <DialogHeader>
        <DialogTitle>Replace Examination File</DialogTitle>
        <DialogDescription>
          Upload a new file for &ldquo;{examination?.title}&rdquo;.
        </DialogDescription>
      </DialogHeader>

      <div className="mt-4 space-y-4">
        <div className="flex items-start gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Students will see the new paper after conversion completes (DOC and
            DOCX files are converted to PDF automatically).
          </span>
        </div>

        {errorMsg && (
          <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <label
          htmlFor="exam-replace-file-input"
          className="flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed bg-muted/20 p-4 text-center transition-colors hover:bg-muted/40"
        >
          <FileUp className="mb-1.5 h-6 w-6 text-muted-foreground" />
          {selectedFile ? (
            <>
              <span className="text-sm font-medium">{selectedFile.name}</span>
              <span className="text-xs text-muted-foreground">
                {formatBytes(selectedFile.size)}
              </span>
            </>
          ) : (
            <>
              <span className="text-sm font-medium">
                Click to choose replacement file
              </span>
              <span className="text-xs text-muted-foreground">
                PDF, DOC, DOCX (50 MB) · JPG, PNG, WEBP (10 MB)
              </span>
            </>
          )}
          <input
            id="exam-replace-file-input"
            type="file"
            accept={ACCEPTED_EXAM_EXTENSIONS}
            disabled={isUploading}
            className="hidden"
            onChange={(e) => handleFilePick(e.target.files?.[0])}
          />
        </label>

        {progress && (
          <UploadProgressBar
            progress={progress}
            onCancel={isUploading ? () => abortRef.current?.abort() : undefined}
          />
        )}
      </div>

      <DialogFooter className="mt-6">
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
          {canRetry ? (
            <>
              <RotateCcw className="mr-1.5 h-4 w-4" />
              Retry Upload
            </>
          ) : isUploading ? (
            'Uploading...'
          ) : (
            'Replace File'
          )}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
