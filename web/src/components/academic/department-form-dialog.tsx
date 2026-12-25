'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DepartmentFormValues,
  departmentSchema,
} from '@/lib/academic-schemas';
import { normalizeApiError } from '@/lib/api-client';
import { mapServerErrorsToForm } from '@/lib/auth-schemas';
import { DepartmentItem } from '@/types/academic';
import { Role } from '@/types/auth';
import { FacultyAsyncSelect } from './faculty-async-select';

export interface DepartmentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role: Role;
  assignedFacultyId?: string | null;
  assignedFacultyName?: string;
  editingDepartment?: DepartmentItem | null;
  isSubmitting?: boolean;
  onSubmitValues: (values: DepartmentFormValues) => Promise<void>;
}

export function DepartmentFormDialog({
  open,
  onOpenChange,
  role,
  assignedFacultyId,
  assignedFacultyName,
  editingDepartment,
  isSubmitting = false,
  onSubmitValues,
}: DepartmentFormDialogProps) {
  const [formError, setFormError] = useState<string | null>(null);
  const isSuperAdmin = role === 'SUPER_ADMIN';

  const form = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentSchema),
    defaultValues: {
      name: '',
      code: '',
      facultyId: assignedFacultyId ?? '',
    },
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      name: editingDepartment?.name ?? '',
      code: editingDepartment?.code ?? '',
      facultyId:
        editingDepartment?.facultyId ??
        (isSuperAdmin ? '' : (assignedFacultyId ?? '')),
    });
  }, [assignedFacultyId, editingDepartment, form, isSuperAdmin, open]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setFormError(null);
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = async (values: DepartmentFormValues) => {
    setFormError(null);
    try {
      await onSubmitValues(values);
      onOpenChange(false);
    } catch (error) {
      const apiErr = normalizeApiError(error);
      const unmapped = mapServerErrorsToForm(apiErr, form.setError, [
        'name',
        'code',
        'facultyId',
      ]);
      setFormError(unmapped);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogHeader>
        <DialogTitle>
          {editingDepartment ? 'Edit Department' : 'Create Department'}
        </DialogTitle>
        <DialogDescription>
          {isSuperAdmin
            ? 'Assign the department to a faculty.'
            : 'Departments you manage belong to your assigned faculty.'}
        </DialogDescription>
      </DialogHeader>

      <form
        onSubmit={(e) => void form.handleSubmit(handleSubmit)(e)}
        className="mt-4 space-y-4"
        noValidate
      >
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <div className="space-y-1">
          <label htmlFor="dept-name" className="text-sm font-medium">
            Department Name
          </label>
          <input
            id="dept-name"
            type="text"
            placeholder="Software Engineering"
            className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            {...form.register('name')}
          />
          {form.formState.errors.name && (
            <p className="text-xs text-destructive">
              {form.formState.errors.name.message}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <label htmlFor="dept-code" className="text-sm font-medium">
            Code (optional)
          </label>
          <input
            id="dept-code"
            type="text"
            placeholder="SWE"
            className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            {...form.register('code')}
          />
          {form.formState.errors.code && (
            <p className="text-xs text-destructive">
              {form.formState.errors.code.message}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium">Faculty</label>
          {isSuperAdmin ? (
            <Controller
              control={form.control}
              name="facultyId"
              render={({ field }) => (
                <FacultyAsyncSelect
                  value={field.value}
                  onChange={field.onChange}
                  clearable={false}
                />
              )}
            />
          ) : (
            <input
              type="text"
              readOnly
              disabled
              aria-label="Assigned faculty"
              value={assignedFacultyName ?? assignedFacultyId ?? 'Assigned Faculty'}
              className="flex h-9 w-full cursor-not-allowed rounded-md border border-input bg-muted px-3 text-sm text-muted-foreground"
            />
          )}
          {form.formState.errors.facultyId && (
            <p className="text-xs text-destructive">
              {form.formState.errors.facultyId.message}
            </p>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? 'Saving...'
              : editingDepartment
                ? 'Save Changes'
                : 'Create Department'}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
