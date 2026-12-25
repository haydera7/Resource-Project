'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { AlertCircle, FileUp, RotateCcw } from 'lucide-react';
import { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { DepartmentAsyncSelect } from '@/components/academic/department-async-select';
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
import { resourceKeys, useCategoriesQuery } from '@/hooks/use-resources';
import { normalizeApiError } from '@/lib/api-client';
import { mapServerErrorsToForm } from '@/lib/auth-schemas';
import {
  CreateResourceFormInput,
  CreateResourceFormValues,
  createResourceSchema,
} from '@/lib/resource-schemas';
import { useAuth } from '@/providers/auth-provider';
import { resourcesService } from '@/services/resources.service';
import {
  UploadProgressBar,
  UploadProgressState,
} from './upload-progress-bar';

export interface ResourceUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultDepartmentId?: string;
}

export function ResourceUploadDialog({
  open,
  onOpenChange,
  defaultDepartmentId,
}: ResourceUploadDialogProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [canRetry, setCanRetry] = useState(false);
  const [progress, setProgress] = useState<UploadProgressState | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const uploadStartTimeRef = useRef<number>(0);

  const categoriesQuery = useCategoriesQuery({ page: 1, limit: 100 });
  const activeCategories = (categoriesQuery.data?.data ?? []).filter(
    (c) => c.isActive,
  );

  const form = useForm<
    CreateResourceFormInput,
    unknown,
    CreateResourceFormValues
  >({
    resolver: zodResolver(createResourceSchema),
    defaultValues: {
      title: '',
      description: '',
      departmentId: defaultDepartmentId ?? '',
      categoryId: '',
      semester: '',
      status: 'DRAFT',
    },
  });

  const fileValidation = selectedFile
    ? validateResourceFile(selectedFile)
    : null;
  const requiresConversion =
    fileValidation?.valid && fileValidation.spec?.requiresConversion;

  const handleFilePick = (file: File | undefined) => {
    setCanRetry(false);
    if (!file) return;
    const result = validateResourceFile(file);
    if (!result.valid) {
      setSelectedFile(null);
      setFileError(result.error ?? 'Invalid file');
      return;
    }
    setFileError(null);
    setSelectedFile(file);
    if (result.spec?.requiresConversion) {
      form.setValue('status', 'DRAFT');
    }
  };

  const resetAndClose = (nextOpen: boolean) => {
    if (isUploading) return;
    if (!nextOpen) {
      setSelectedFile(null);
      setFileError(null);
      setFormError(null);
      setProgress(null);
      setCanRetry(false);
      form.reset();
    }
    onOpenChange(nextOpen);
  };

  const runUpload = async (values: CreateResourceFormValues) => {
    if (!selectedFile) {
      setFileError('Please select a file to upload.');
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    uploadStartTimeRef.current = Date.now();
    setIsUploading(true);
    setCanRetry(false);
    setFormError(null);
    setProgress({
      percentage: 0,
      loadedBytes: 0,
      totalBytes: selectedFile.size,
      bytesPerSecond: 0,
    });

    try {
      await resourcesService.create(values, selectedFile, {
        signal: controller.signal,
        onProgress: (event) => {
          const loaded = event.loaded;
          const total = event.total ?? selectedFile.size;
          const elapsedSec = Math.max(
            0.1,
            (Date.now() - uploadStartTimeRef.current) / 1000,
          );
          setProgress({
            percentage: total > 0 ? Math.min(100, Math.round((loaded / total) * 100)) : 0,
            loadedBytes: loaded,
            totalBytes: total,
            bytesPerSecond: loaded / elapsedSec,
          });
        },
      });

      await queryClient.invalidateQueries({ queryKey: resourceKeys.resources });
      toast.success(
        requiresConversion
          ? 'Resource uploaded. Document conversion queued as Draft.'
          : 'Resource uploaded successfully.',
      );
      setIsUploading(false);
      resetAndClose(false);
    } catch (error) {
      setIsUploading(false);
      setProgress(null);
      if (axios.isCancel(error)) {
        setFormError('Upload cancelled.');
        setCanRetry(true);
        return;
      }
      const apiErr = normalizeApiError(error);
      const unmapped = mapServerErrorsToForm(apiErr, form.setError, [
        'title',
        'description',
        'departmentId',
        'categoryId',
        'semester',
      ]);
      setFormError(unmapped ?? apiErr.messages[0]);
      setCanRetry(true);
    } finally {
      abortControllerRef.current = null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={resetAndClose}>
      <DialogHeader>
        <DialogTitle>Upload Resource</DialogTitle>
        <DialogDescription>
          Upload PDF, Word, PowerPoint, image, or video files directly to secure
          storage.
        </DialogDescription>
      </DialogHeader>

      <form
        onSubmit={(e) => void form.handleSubmit(runUpload)(e)}
        className="mt-4 max-h-[75vh] space-y-4 overflow-y-auto pr-1"
        noValidate
      >
        {formError && (
          <div
            role="alert"
            className="flex items-start justify-between gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
            {canRetry && !isUploading && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-6 px-2 text-xs"
                onClick={() => void form.handleSubmit(runUpload)()}
              >
                <RotateCcw className="mr-1 h-3 w-3" />
                Retry
              </Button>
            )}
          </div>
        )}

        <div className="space-y-1">
          <label className="text-sm font-medium">File</label>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-input bg-muted/30 p-4 text-center hover:bg-muted/50">
            <FileUp className="mb-1.5 h-6 w-6 text-muted-foreground" />
            <span className="text-xs font-medium">
              {selectedFile
                ? `${selectedFile.name} (${formatBytes(selectedFile.size)})`
                : 'Click to choose a file'}
            </span>
            <span className="mt-0.5 text-[11px] text-muted-foreground">
              Docs/Slides max 50 MB · Images max 10 MB · Videos max 500 MB
            </span>
            <input
              type="file"
              accept={ACCEPTED_RESOURCE_EXTENSIONS}
              disabled={isUploading}
              className="hidden"
              onChange={(e) => handleFilePick(e.target.files?.[0])}
            />
          </label>
          {fileError && (
            <p className="text-xs text-destructive">{fileError}</p>
          )}
        </div>

        {progress && (
          <UploadProgressBar
            progress={progress}
            onCancel={() => abortControllerRef.current?.abort()}
          />
        )}

        <div className="space-y-1">
          <label htmlFor="res-title" className="text-sm font-medium">
            Title
          </label>
          <input
            id="res-title"
            type="text"
            disabled={isUploading}
            className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            {...form.register('title')}
          />
          {form.formState.errors.title && (
            <p className="text-xs text-destructive">
              {form.formState.errors.title.message}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <label htmlFor="res-desc" className="text-sm font-medium">
            Description (optional)
          </label>
          <textarea
            id="res-desc"
            rows={2}
            disabled={isUploading}
            className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            {...form.register('description')}
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium">Department</label>
          <Controller
            control={form.control}
            name="departmentId"
            render={({ field }) => (
              <DepartmentAsyncSelect
                value={field.value}
                onChange={field.onChange}
                facultyId={
                  user?.role === 'ADMIN'
                    ? (user.facultyId ?? undefined)
                    : undefined
                }
                disabled={isUploading}
                clearable={false}
              />
            )}
          />
          {form.formState.errors.departmentId && (
            <p className="text-xs text-destructive">
              {form.formState.errors.departmentId.message}
            </p>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="res-cat" className="text-sm font-medium">
              Category
            </label>
            <select
              id="res-cat"
              disabled={isUploading}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              {...form.register('categoryId')}
            >
              <option value="">Select category...</option>
              {activeCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {form.formState.errors.categoryId && (
              <p className="text-xs text-destructive">
                {form.formState.errors.categoryId.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label htmlFor="res-sem" className="text-sm font-medium">
              Semester (optional)
            </label>
            <input
              id="res-sem"
              type="number"
              min={1}
              max={12}
              placeholder="1 - 12"
              disabled={isUploading}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              {...form.register('semester')}
            />
            {form.formState.errors.semester && (
              <p className="text-xs text-destructive">
                {form.formState.errors.semester.message}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="res-status" className="text-sm font-medium">
            Publication Status
          </label>
          {requiresConversion ? (
            <p className="rounded-md border bg-muted/40 p-2.5 text-xs text-muted-foreground">
              Saved as <strong>DRAFT</strong>. Word/PowerPoint files convert to
              PDF first and can be published once conversion is{' '}
              <strong>READY</strong>.
            </p>
          ) : (
            <select
              id="res-status"
              disabled={isUploading}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              {...form.register('status')}
            >
              <option value="DRAFT">Save as Draft</option>
              <option value="PUBLISHED">Publish immediately</option>
            </select>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isUploading}
            onClick={() => resetAndClose(false)}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isUploading}>
            {isUploading ? 'Uploading...' : 'Upload Resource'}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
