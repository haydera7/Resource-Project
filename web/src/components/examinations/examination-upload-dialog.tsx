'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { AlertCircle, FileUp, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { CourseAsyncSelect } from '@/components/academic/course-async-select';
import { DepartmentAsyncSelect } from '@/components/academic/department-async-select';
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
import { mapServerErrorsToForm } from '@/lib/auth-schemas';
import { EXAM_TYPE_LABELS, suggestExamTitle } from '@/lib/exam-helpers';
import {
  CreateExaminationFormInput,
  CreateExaminationFormValues,
  createExaminationSchema,
} from '@/lib/examination-schemas';
import { useAuth } from '@/providers/auth-provider';
import { examinationsService } from '@/services/examinations.service';
import { CourseItem } from '@/types/academic';
import { ExaminationType } from '@/types/examinations';

export interface ExaminationUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultDepartmentId?: string;
}

const EXAM_TYPES: ExaminationType[] = [
  'MIDTERM',
  'FINAL',
  'SUPPLEMENTARY',
  'QUIZ',
  'OTHER',
];

export function ExaminationUploadDialog({
  open,
  onOpenChange,
  defaultDepartmentId,
}: ExaminationUploadDialogProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<CourseItem | undefined>(
    undefined,
  );
  const [titleManuallyEdited, setTitleManuallyEdited] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [canRetry, setCanRetry] = useState(false);
  const [progress, setProgress] = useState<UploadProgressState | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const uploadStartTimeRef = useRef<number>(0);

  const form = useForm<
    CreateExaminationFormInput,
    unknown,
    CreateExaminationFormValues
  >({
    resolver: zodResolver(createExaminationSchema),
    defaultValues: {
      title: '',
      departmentId: defaultDepartmentId ?? '',
      courseId: '',
      year: new Date().getFullYear(),
      type: 'FINAL',
      semester: '',
    },
  });

  const departmentId = form.watch('departmentId');
  const watchedType = form.watch('type');
  const watchedYear = form.watch('year');

  useEffect(() => {
    if (titleManuallyEdited) return;
    const suggestion = suggestExamTitle({
      courseCode: selectedCourse?.code,
      type: watchedType,
      year: watchedYear as number | string,
    });
    if (suggestion) {
      form.setValue('title', suggestion, { shouldValidate: false });
    }
  }, [
    selectedCourse?.code,
    watchedType,
    watchedYear,
    titleManuallyEdited,
    form,
  ]);

  const fileValidation = selectedFile ? validateExamFile(selectedFile) : null;
  const requiresConversion =
    fileValidation?.valid && fileValidation.spec?.requiresConversion;

  const handleFilePick = (file: File | undefined) => {
    setCanRetry(false);
    if (!file) return;
    const result = validateExamFile(file);
    if (!result.valid) {
      setSelectedFile(null);
      setFileError(result.error ?? 'Invalid file');
      return;
    }
    setFileError(null);
    setSelectedFile(file);
  };

  const resetAndClose = (nextOpen: boolean) => {
    if (isUploading) return;
    if (!nextOpen) {
      setSelectedFile(null);
      setSelectedCourse(undefined);
      setTitleManuallyEdited(false);
      setFileError(null);
      setFormError(null);
      setProgress(null);
      setCanRetry(false);
      form.reset({
        title: '',
        departmentId: defaultDepartmentId ?? '',
        courseId: '',
        year: new Date().getFullYear(),
        type: 'FINAL',
        semester: '',
      });
    }
    onOpenChange(nextOpen);
  };

  const runUpload = async (values: CreateExaminationFormValues) => {
    if (!selectedFile) {
      setFileError('Please select an examination file to upload.');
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
      await examinationsService.create(values, selectedFile, {
        signal: controller.signal,
        onProgress: (event) => {
          const loaded = event.loaded;
          const total = event.total ?? selectedFile.size;
          const elapsedSeconds = Math.max(
            0.1,
            (Date.now() - uploadStartTimeRef.current) / 1000,
          );
          setProgress({
            percentage:
              total > 0 ? Math.min(100, Math.round((loaded / total) * 100)) : 0,
            loadedBytes: loaded,
            totalBytes: total,
            bytesPerSecond: loaded / elapsedSeconds,
          });
        },
      });

      await queryClient.invalidateQueries({ queryKey: examinationKeys.all });
      toast.success(
        requiresConversion
          ? 'Examination uploaded. Document is converting to PDF and will become available automatically.'
          : 'Examination uploaded and available to students.',
      );
      setIsUploading(false);
      resetAndClose(false);
    } catch (error) {
      setIsUploading(false);
      setProgress(null);
      if (axios.isCancel(error)) {
        setFormError('Upload cancelled. You can retry whenever ready.');
        setCanRetry(true);
        return;
      }

      const apiErr = normalizeApiError(error);
      const unmapped = mapServerErrorsToForm(apiErr, form.setError, [
        'title',
        'departmentId',
        'courseId',
        'year',
        'type',
        'semester',
      ]);
      setFormError(unmapped ?? apiErr.messages[0]);
      setCanRetry(true);
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleCancelUpload = () => {
    abortControllerRef.current?.abort();
  };

  return (
    <Dialog open={open} onOpenChange={resetAndClose}>
      <DialogHeader>
        <DialogTitle>Upload Examination</DialogTitle>
        <DialogDescription>
          Upload a past examination paper (PDF, DOC, DOCX, or scanned image).
          DOC and DOCX files convert to PDF automatically before becoming
          visible to students.
        </DialogDescription>
      </DialogHeader>

      <form
        onSubmit={form.handleSubmit(runUpload)}
        className="mt-4 space-y-4"
        noValidate
      >
        {formError && (
          <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Department</label>
            <Controller
              control={form.control}
              name="departmentId"
              render={({ field }) => (
                <DepartmentAsyncSelect
                  value={field.value}
                  onChange={(nextDeptId) => {
                    if (nextDeptId !== field.value) {
                      field.onChange(nextDeptId);
                      form.setValue('courseId', '');
                      setSelectedCourse(undefined);
                    }
                  }}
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

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Course</label>
            <Controller
              control={form.control}
              name="courseId"
              render={({ field }) => (
                <CourseAsyncSelect
                  value={field.value}
                  onChange={field.onChange}
                  onCourseSelect={(course) => setSelectedCourse(course)}
                  departmentId={departmentId}
                  disabled={isUploading || !departmentId}
                  clearable={false}
                />
              )}
            />
            {form.formState.errors.courseId && (
              <p className="text-xs text-destructive">
                {form.formState.errors.courseId.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label htmlFor="exam-year" className="text-sm font-medium">
              Year
            </label>
            <input
              id="exam-year"
              type="number"
              min={1900}
              max={2100}
              disabled={isUploading}
              {...form.register('year')}
              className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            {form.formState.errors.year && (
              <p className="text-xs text-destructive">
                {form.formState.errors.year.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="exam-type" className="text-sm font-medium">
              Type
            </label>
            <select
              id="exam-type"
              disabled={isUploading}
              {...form.register('type')}
              className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {EXAM_TYPES.map((t) => (
                <option key={t} value={t}>
                  {EXAM_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
            {form.formState.errors.type && (
              <p className="text-xs text-destructive">
                {form.formState.errors.type.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="exam-semester" className="text-sm font-medium">
              Semester (optional)
            </label>
            <input
              id="exam-semester"
              type="number"
              min={1}
              max={12}
              placeholder="1 - 12"
              disabled={isUploading}
              {...form.register('semester')}
              className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            {form.formState.errors.semester && (
              <p className="text-xs text-destructive">
                {form.formState.errors.semester.message}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="exam-title" className="text-sm font-medium">
            Title
          </label>
          <input
            id="exam-title"
            type="text"
            placeholder="e.g. CS301 Final 2025"
            disabled={isUploading}
            {...form.register('title', {
              onChange: () => setTitleManuallyEdited(true),
            })}
            className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <p className="text-xs text-muted-foreground">
            Auto-suggested from course, type, and year; you can edit it freely.
          </p>
          {form.formState.errors.title && (
            <p className="text-xs text-destructive">
              {form.formState.errors.title.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium">Examination File</label>
          <label
            htmlFor="exam-file-input"
            className="flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed bg-muted/20 p-4 text-center transition-colors hover:bg-muted/40"
          >
            <FileUp className="mb-1.5 h-6 w-6 text-muted-foreground" />
            {selectedFile ? (
              <>
                <span className="text-sm font-medium">{selectedFile.name}</span>
                <span className="text-xs text-muted-foreground">
                  {formatBytes(selectedFile.size)}
                  {requiresConversion
                    ? ' · Will convert to PDF automatically'
                    : ''}
                </span>
              </>
            ) : (
              <>
                <span className="text-sm font-medium">
                  Click to choose an examination file
                </span>
                <span className="text-xs text-muted-foreground">
                  PDF, DOC, DOCX (up to 50 MB) · JPG, PNG, WEBP (up to 10 MB)
                </span>
              </>
            )}
            <input
              id="exam-file-input"
              type="file"
              accept={ACCEPTED_EXAM_EXTENSIONS}
              disabled={isUploading}
              className="hidden"
              onChange={(e) => handleFilePick(e.target.files?.[0])}
            />
          </label>
          {fileError && <p className="text-xs text-destructive">{fileError}</p>}
        </div>

        {progress && (
          <UploadProgressBar
            progress={progress}
            onCancel={isUploading ? handleCancelUpload : undefined}
          />
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isUploading}
            onClick={() => resetAndClose(false)}
          >
            Cancel
          </Button>
          {canRetry ? (
            <Button type="submit" disabled={isUploading}>
              <RotateCcw className="mr-1.5 h-4 w-4" />
              Retry Upload
            </Button>
          ) : (
            <Button type="submit" disabled={isUploading}>
              {isUploading ? 'Uploading...' : 'Upload Examination'}
            </Button>
          )}
        </DialogFooter>
      </form>
    </Dialog>
  );
}
