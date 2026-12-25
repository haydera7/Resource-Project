'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  KeyRound,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { DataTable, DataTableColumn } from '@/components/common/data-table';
import { PageHeader } from '@/components/common/page-header';
import { StatusBadge } from '@/components/common/status-badge';
import { AuthGuard } from '@/components/layout/auth-guard';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { usePagination } from '@/hooks/use-pagination';
import { normalizeApiError } from '@/lib/api-client';
import {
  CreateAdminFormValues,
  createAdminSchema,
  mapServerErrorsToForm,
  ResetAdminPasswordFormValues,
  resetAdminPasswordSchema,
  UpdateAdminFormValues,
  updateAdminSchema,
} from '@/lib/auth-schemas';
import { adminsService } from '@/services/admins.service';
import { authService } from '@/services/auth.service';
import { AuthUser } from '@/types/auth';

function AdminsContent() {
  const queryClient = useQueryClient();
  const { page, limit, setPage, resetPage } = usePagination({ initialLimit: 10 });
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<AuthUser | null>(null);
  const [resetTarget, setResetTarget] = useState<AuthUser | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AuthUser | null>(null);

  const [dialogError, setDialogError] = useState<string | null>(null);

  const adminsQuery = useQuery({
    queryKey: ['admins', { page, limit, search: searchTerm }],
    queryFn: () => adminsService.list({ page, limit, search: searchTerm }),
  });

  const facultiesQuery = useQuery({
    queryKey: ['academic', 'faculties'],
    queryFn: () => authService.listFaculties(),
  });

  const facultyMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const f of facultiesQuery.data?.data ?? []) {
      map.set(f.id, f.name);
    }
    return map;
  }, [facultiesQuery.data]);

  const createForm = useForm<CreateAdminFormValues>({
    resolver: zodResolver(createAdminSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      facultyId: '',
      status: 'ACTIVE',
    },
  });

  const editForm = useForm<UpdateAdminFormValues>({
    resolver: zodResolver(updateAdminSchema),
    defaultValues: { fullName: '', facultyId: '', status: 'ACTIVE' },
  });

  const resetPwdForm = useForm<ResetAdminPasswordFormValues>({
    resolver: zodResolver(resetAdminPasswordSchema),
    defaultValues: { newPassword: '' },
  });

  const createMutation = useMutation({
    mutationFn: (values: CreateAdminFormValues) => adminsService.create(values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admins'] });
      setCreateOpen(false);
      createForm.reset();
      setDialogError(null);
      toast.success('Admin account created');
    },
    onError: (err) => {
      const apiErr = normalizeApiError(err);
      const unmapped = mapServerErrorsToForm(apiErr, createForm.setError, [
        'fullName',
        'email',
        'password',
        'facultyId',
      ]);
      setDialogError(unmapped ?? apiErr.messages[0]);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: UpdateAdminFormValues }) =>
      adminsService.update(id, values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admins'] });
      setEditingAdmin(null);
      setDialogError(null);
      toast.success('Admin account updated');
    },
    onError: (err) => {
      const apiErr = normalizeApiError(err);
      const unmapped = mapServerErrorsToForm(apiErr, editForm.setError, [
        'fullName',
        'facultyId',
        'status',
      ]);
      setDialogError(unmapped ?? apiErr.messages[0]);
    },
  });

  const resetPwdMutation = useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: ResetAdminPasswordFormValues;
    }) => adminsService.resetPassword(id, values),
    onSuccess: (res) => {
      setResetTarget(null);
      resetPwdForm.reset();
      setDialogError(null);
      toast.success(res.message);
    },
    onError: (err) => {
      const apiErr = normalizeApiError(err);
      const unmapped = mapServerErrorsToForm(apiErr, resetPwdForm.setError, [
        'newPassword',
      ]);
      setDialogError(unmapped ?? apiErr.messages[0]);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminsService.remove(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admins'] });
      setDeleteTarget(null);
      toast.success('Admin account removed (historical records preserved)');
    },
    onError: (err) => {
      toast.error(normalizeApiError(err).messages[0]);
    },
  });

  const openEditDialog = (admin: AuthUser) => {
    setDialogError(null);
    editForm.reset({
      fullName: admin.fullName,
      facultyId: admin.facultyId ?? '',
      status: admin.status,
    });
    setEditingAdmin(admin);
  };

  const columns: DataTableColumn<AuthUser>[] = [
    {
      key: 'name',
      header: 'Admin',
      cell: (row) => (
        <div>
          <p className="font-medium">{row.fullName}</p>
          <p className="text-xs text-muted-foreground">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'faculty',
      header: 'Assigned Faculty',
      cell: (row) =>
        row.facultyId
          ? (facultyMap.get(row.facultyId) ?? row.facultyId)
          : 'Unassigned',
    },
    {
      key: 'status',
      header: 'Status',
      cell: (row) => (
        <StatusBadge
          label={row.status}
          tone={row.status === 'ACTIVE' ? 'success' : 'danger'}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      cell: (row) => (
        <div className="flex justify-end gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Edit admin"
            onClick={() => openEditDialog(row)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Reset password"
            onClick={() => {
              setDialogError(null);
              resetPwdForm.reset();
              setResetTarget(row);
            }}
          >
            <KeyRound className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Remove admin"
            onClick={() => setDeleteTarget(row)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchTerm(searchInput.trim());
    resetPage();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admins"
        description="Manage faculty administrator accounts and their assigned faculties."
        actions={
          <Button
            type="button"
            onClick={() => {
              setDialogError(null);
              createForm.reset({
                fullName: '',
                email: '',
                password: '',
                facultyId: '',
                status: 'ACTIVE',
              });
              setCreateOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Create Admin
          </Button>
        }
      />

      <form onSubmit={handleSearchSubmit} className="flex max-w-md gap-2">
        <div className="relative flex-1">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name or email..."
            className="flex h-9 w-full rounded-md border border-input bg-background py-2 pr-3 pl-9 text-sm"
          />
        </div>
        <Button type="submit" variant="outline" size="sm">
          Search
        </Button>
      </form>

      <DataTable
        columns={columns}
        data={adminsQuery.data?.data ?? []}
        meta={adminsQuery.data?.meta}
        getRowKey={(row) => row.id}
        isLoading={adminsQuery.isLoading}
        error={adminsQuery.error}
        onRetry={() => void adminsQuery.refetch()}
        onPageChange={setPage}
        emptyTitle="No faculty admins found"
        emptyDescription={
          searchTerm
            ? 'No admin accounts match your search query.'
            : 'Create a faculty admin account to delegate faculty management.'
        }
      />

      {/* Create Admin Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogHeader>
          <DialogTitle>Create Faculty Admin</DialogTitle>
          <DialogDescription>
            Assign the administrator to exactly one faculty.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) =>
            void createForm.handleSubmit((vals) => createMutation.mutate(vals))(e)
          }
          className="mt-4 space-y-4"
          noValidate
        >
          {dialogError && (
            <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{dialogError}</span>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-sm font-medium">Full Name</label>
            <input
              type="text"
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              {...createForm.register('fullName')}
            />
            {createForm.formState.errors.fullName && (
              <p className="text-xs text-destructive">
                {createForm.formState.errors.fullName.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Email</label>
            <input
              type="email"
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              {...createForm.register('email')}
            />
            {createForm.formState.errors.email && (
              <p className="text-xs text-destructive">
                {createForm.formState.errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Temporary Password</label>
            <input
              type="password"
              placeholder="Min 8 chars, letter + number"
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              {...createForm.register('password')}
            />
            {createForm.formState.errors.password && (
              <p className="text-xs text-destructive">
                {createForm.formState.errors.password.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Assigned Faculty</label>
            <select
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              {...createForm.register('facultyId')}
            >
              <option value="">Select a faculty...</option>
              {(facultiesQuery.data?.data ?? []).map((faculty) => (
                <option key={faculty.id} value={faculty.id}>
                  {faculty.name}
                </option>
              ))}
            </select>
            {createForm.formState.errors.facultyId && (
              <p className="text-xs text-destructive">
                {createForm.formState.errors.facultyId.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Status</label>
            <select
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              {...createForm.register('status')}
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="DISABLED">DISABLED</option>
            </select>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Creating...' : 'Create Admin'}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Edit Admin Dialog */}
      <Dialog
        open={Boolean(editingAdmin)}
        onOpenChange={(open) => !open && setEditingAdmin(null)}
      >
        <DialogHeader>
          <DialogTitle>Edit Faculty Admin</DialogTitle>
          <DialogDescription>{editingAdmin?.email}</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) =>
            void editForm.handleSubmit((vals) => {
              if (!editingAdmin) return;
              updateMutation.mutate({ id: editingAdmin.id, values: vals });
            })(e)
          }
          className="mt-4 space-y-4"
          noValidate
        >
          {dialogError && (
            <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{dialogError}</span>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-sm font-medium">Full Name</label>
            <input
              type="text"
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              {...editForm.register('fullName')}
            />
            {editForm.formState.errors.fullName && (
              <p className="text-xs text-destructive">
                {editForm.formState.errors.fullName.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Assigned Faculty</label>
            <select
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              {...editForm.register('facultyId')}
            >
              <option value="">Select a faculty...</option>
              {(facultiesQuery.data?.data ?? []).map((faculty) => (
                <option key={faculty.id} value={faculty.id}>
                  {faculty.name}
                </option>
              ))}
            </select>
            {editForm.formState.errors.facultyId && (
              <p className="text-xs text-destructive">
                {editForm.formState.errors.facultyId.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Status</label>
            <select
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              {...editForm.register('status')}
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="DISABLED">DISABLED</option>
            </select>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditingAdmin(null)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Reset Admin Password Dialog */}
      <Dialog
        open={Boolean(resetTarget)}
        onOpenChange={(open) => !open && setResetTarget(null)}
      >
        <DialogHeader>
          <DialogTitle>Reset Admin Password</DialogTitle>
          <DialogDescription>
            Set a new password for {resetTarget?.fullName}. All active sessions
            will be revoked.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) =>
            void resetPwdForm.handleSubmit((vals) => {
              if (!resetTarget) return;
              resetPwdMutation.mutate({ id: resetTarget.id, values: vals });
            })(e)
          }
          className="mt-4 space-y-4"
          noValidate
        >
          {dialogError && (
            <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{dialogError}</span>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-sm font-medium">New Password</label>
            <input
              type="password"
              placeholder="Min 8 chars, letter + number"
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              {...resetPwdForm.register('newPassword')}
            />
            {resetPwdForm.formState.errors.newPassword && (
              <p className="text-xs text-destructive">
                {resetPwdForm.formState.errors.newPassword.message}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setResetTarget(null)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={resetPwdMutation.isPending}>
              {resetPwdMutation.isPending ? 'Resetting...' : 'Reset Password'}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Delete Admin Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Remove Faculty Admin"
        description={`Are you sure you want to remove ${deleteTarget?.fullName}? Their active sessions will be revoked immediately, while all historical records linked to this admin are preserved.`}
        confirmLabel="Remove Admin"
        variant="destructive"
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (!deleteTarget) return;
          deleteMutation.mutate(deleteTarget.id);
        }}
      />
    </div>
  );
}

export default function AdminsPage() {
  return (
    <AuthGuard allowedRoles={['SUPER_ADMIN']}>
      <AdminsContent />
    </AuthGuard>
  );
}
