'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/page-header';
import { StatusBadge } from '@/components/common/status-badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { normalizeApiError } from '@/lib/api-client';
import {
  ChangePasswordFormValues,
  changePasswordSchema,
  mapServerErrorsToForm,
  UpdateProfileFormValues,
  updateProfileSchema,
} from '@/lib/auth-schemas';
import { useAuth } from '@/providers/auth-provider';
import { authService } from '@/services/auth.service';

export default function ProfilePage() {
  const { setUser, logoutAll } = useAuth();
  const [profileError, setProfileError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const meQuery = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () => authService.getMe(),
  });

  const profileForm = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: { fullName: '', phone: '' },
  });

  useEffect(() => {
    if (meQuery.data) {
      profileForm.reset({
        fullName: meQuery.data.fullName,
        phone: meQuery.data.phone ?? '',
      });
    }
  }, [meQuery.data, profileForm]);

  const passwordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: (values: UpdateProfileFormValues) =>
      authService.updateMe(values),
    onSuccess: (updated) => {
      setUser(updated);
      setProfileError(null);
      toast.success('Profile updated');
    },
    onError: (err) => {
      const apiErr = normalizeApiError(err);
      const unmapped = mapServerErrorsToForm(apiErr, profileForm.setError, [
        'fullName',
        'phone',
      ]);
      setProfileError(unmapped ?? apiErr.messages[0]);
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: (values: ChangePasswordFormValues) =>
      authService.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      }),
    onSuccess: async (res) => {
      setPasswordError(null);
      passwordForm.reset();
      toast.success(`${res.message}. Please sign in again.`);
      await logoutAll();
    },
    onError: (err) => {
      const apiErr = normalizeApiError(err);
      const unmapped = mapServerErrorsToForm(apiErr, passwordForm.setError, [
        'currentPassword',
        'newPassword',
      ]);
      setPasswordError(unmapped ?? apiErr.messages[0]);
    },
  });

  if (meQuery.isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="My Profile"
          description="Manage your account details and password."
        />
        <Skeleton className="h-56 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (meQuery.isError || !meQuery.data) {
    const apiErr = normalizeApiError(meQuery.error);
    return (
      <div className="space-y-6">
        <PageHeader
          title="My Profile"
          description="Manage your account details and password."
        />
        <div className="flex flex-col items-center justify-center rounded-lg border border-destructive/30 bg-destructive/5 p-8 text-center">
          <AlertCircle className="mb-3 h-8 w-8 text-destructive" />
          <p className="text-sm font-medium text-destructive">{apiErr.error}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {apiErr.messages.join(' ')}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => void meQuery.refetch()}
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  const profile = meQuery.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        description="Manage your account details and security settings."
        actions={
          <StatusBadge
            label={profile.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Faculty Admin'}
            tone="info"
          />
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Profile Details</CardTitle>
            <CardDescription>{profile.email}</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) =>
                void profileForm.handleSubmit((vals) =>
                  updateProfileMutation.mutate(vals),
                )(e)
              }
              className="space-y-4"
              noValidate
            >
              {profileError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{profileError}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="fullName" className="text-sm font-medium">
                  Full Name
                </label>
                <input
                  id="fullName"
                  type="text"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  {...profileForm.register('fullName')}
                />
                {profileForm.formState.errors.fullName && (
                  <p className="text-xs text-destructive">
                    {profileForm.formState.errors.fullName.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="phone" className="text-sm font-medium">
                  Phone Number (optional)
                </label>
                <input
                  id="phone"
                  type="text"
                  placeholder="+251911223344"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  {...profileForm.register('phone')}
                />
                {profileForm.formState.errors.phone && (
                  <p className="text-xs text-destructive">
                    {profileForm.formState.errors.phone.message}
                  </p>
                )}
              </div>

              <Button type="submit" disabled={updateProfileMutation.isPending}>
                {updateProfileMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                Save Changes
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Change Password</CardTitle>
            <CardDescription>
              Changing your password signs you out from all active devices.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form
              onSubmit={(e) =>
                void passwordForm.handleSubmit((vals) =>
                  changePasswordMutation.mutate(vals),
                )(e)
              }
              className="space-y-4"
              noValidate
            >
              {passwordError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{passwordError}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="currentPassword" className="text-sm font-medium">
                  Current Password
                </label>
                <input
                  id="currentPassword"
                  type="password"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  {...passwordForm.register('currentPassword')}
                />
                {passwordForm.formState.errors.currentPassword && (
                  <p className="text-xs text-destructive">
                    {passwordForm.formState.errors.currentPassword.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="newPassword" className="text-sm font-medium">
                  New Password
                </label>
                <input
                  id="newPassword"
                  type="password"
                  placeholder="Min 8 chars, letter + number"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  {...passwordForm.register('newPassword')}
                />
                {passwordForm.formState.errors.newPassword && (
                  <p className="text-xs text-destructive">
                    {passwordForm.formState.errors.newPassword.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="confirmPassword" className="text-sm font-medium">
                  Confirm New Password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  {...passwordForm.register('confirmPassword')}
                />
                {passwordForm.formState.errors.confirmPassword && (
                  <p className="text-xs text-destructive">
                    {passwordForm.formState.errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="submit"
                  disabled={changePasswordMutation.isPending}
                >
                  {changePasswordMutation.isPending && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Update Password
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void logoutAll()}
                >
                  Sign out all devices
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
