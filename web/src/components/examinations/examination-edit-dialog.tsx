'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { AlertCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { CourseAsyncSelect } from '@/components/academic/course-async-select';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  examinationKeys,
  useUpdateExaminationMutation,
} from '@/hooks/use-examinations';
import { normalizeApiError } from '@/lib/api-client';
import { mapServerErrorsToForm } from '@/lib/auth-schemas';
import { EXAM_TYPE_LABELS } from '@/lib/exam-helpers';
import {
  UpdateExaminationFormInput,
  UpdateExaminationFormValues,
  updateExaminationSchema,
} from '@/lib/examination-schemas';
import { ExaminationItem, ExaminationType } from '@/types/examinations';

export interface ExaminationEditDialogProps {
  examination: ExaminationItem | null;
  departmentName?: string;
  onOpenChange: (open: boolean) => void;
}

const EXAM_TYPES: ExaminationType[] = [
  'MIDTERM',
  'FINAL',
  'SUPPLEMENTARY',
  'QUIZ',
  'OTHER',
];

export function ExaminationEditDialog({
  examination,
  departmentName,
  onOpenChange,
}: ExaminationEditDialogProps) {
  const queryClient = useQueryClient();
  const updateMutation = useUpdateExaminationMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<
    UpdateExaminationFormInput,
    unknown,
    UpdateExaminationFormValues
  >({
    resolver: zodResolver(updateExaminationSchema),
    defaultValues: {
      title: '',
      courseId: '',
      year: new Date().getFullYear(),
      type: 'FINAL',
      semester: '',
    },
  });

  useEffect(() => {
    if (examination) {
      form.reset({
        title: examination.title,
        courseId: examination.courseId,
        year: examination.year,
        type: examination.type,
        semester: examination.semester ?? '',
      });
    }
  }, [examination, form]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setFormError(null);
    }
    onOpenChange(nextOpen);
  };

  const onSubmit = async (values: UpdateExaminationFormValues) => {
    if (!examination) return;
    setFormError(null);
    try {
      await updateMutation.mutateAsync({ id: examination.id, values });
      toast.success('Examination metadata updated');
      onOpenChange(false);
    } catch (error) {
      const apiErr = normalizeApiError(error);
      if (apiErr.statusCode === 403 || apiErr.statusCode === 404) {
        toast.error(apiErr.messages[0]);
        await queryClient.invalidateQueries({ queryKey: examinationKeys.all });
        onOpenChange(false);
        return;
      }
      const unmapped = mapServerErrorsToForm(apiErr, form.setError, [
        'title',
        'courseId',
        'year',
        'type',
        'semester',
      ]);
      setFormError(unmapped ?? apiErr.messages[0]);
    }
  };

  const courseLabel = examination
    ? [
        examination.course?.code ?? examination.courseCode,
        examination.course?.name ?? examination.courseName,
      ]
        .filter(Boolean)
        .join(' - ') || examination.courseId
    : undefined;

  return (
    <Dialog open={Boolean(examination)} onOpenChange={handleOpenChange}>
      <DialogHeader>
        <DialogTitle>Edit Examination Metadata</DialogTitle>
        <DialogDescription>
          Department cannot be changed after upload. You can move the
          examination to another course in the same department.
        </DialogDescription>
      </DialogHeader>

      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="mt-4 space-y-4"
        noValidate
      >
        {formError && (
          <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-sm font-medium">Department (read-only)</label>
          <input
            type="text"
            readOnly
            value={
              examination?.department?.name ??
              departmentName ??
              examination?.departmentId ??
              ''
            }
            className="flex h-9 w-full rounded-md border bg-muted px-3 py-1 text-sm text-muted-foreground"
          />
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
                departmentId={examination?.departmentId}
                selectedLabel={courseLabel}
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

        <div className="space-y-1.5">
          <label htmlFor="edit-exam-title" className="text-sm font-medium">
            Title
          </label>
          <input
            id="edit-exam-title"
            type="text"
            {...form.register('title')}
            className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          {form.formState.errors.title && (
            <p className="text-xs text-destructive">
              {form.formState.errors.title.message}
            </p>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label htmlFor="edit-exam-year" className="text-sm font-medium">
              Year
            </label>
            <input
              id="edit-exam-year"
              type="number"
              min={1900}
              max={2100}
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
            <label htmlFor="edit-exam-type" className="text-sm font-medium">
              Type
            </label>
            <select
              id="edit-exam-type"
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
            <label
              htmlFor="edit-exam-semester"
              className="text-sm font-medium"
            >
              Semester (optional)
            </label>
            <input
              id="edit-exam-semester"
              type="number"
              min={1}
              max={12}
              placeholder="1 - 12"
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

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={updateMutation.isPending}>
            {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
