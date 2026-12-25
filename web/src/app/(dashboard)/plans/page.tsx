'use client';

import { useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  Pencil,
  Plus,
  Power,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { DataTable, DataTableColumn } from '@/components/common/data-table';
import { PageHeader } from '@/components/common/page-header';
import { StatusBadge } from '@/components/common/status-badge';
import { AuthGuard } from '@/components/layout/auth-guard';
import { PlanFormDialog } from '@/components/plans/plan-form-dialog';
import { Button } from '@/components/ui/button';
import { useDebounce } from '@/hooks/use-debounce';
import {
  planKeys,
  useDeletePlanMutation,
  useMakeDefaultPlanMutation,
  usePlansQuery,
  useTogglePlanActiveMutation,
} from '@/hooks/use-plans';
import { useUrlTableState } from '@/hooks/use-url-table-state';
import { normalizeApiError } from '@/lib/api-client';
import {
  formatMoney,
  formatPlanDuration,
  summarizePlanLimits,
} from '@/lib/plan-helpers';
import { PlanItem } from '@/types/plans';

function PlansContent() {
  const queryClient = useQueryClient();
  const { page, search, getParam, setParam, setPage, setSearch } =
    useUrlTableState();
  const activeParam = getParam('isActive');

  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebounce(searchInput, 350);

  useEffect(() => {
    if (debouncedSearch !== search) {
      setSearch(debouncedSearch);
    }
  }, [debouncedSearch, search, setSearch]);

  const isActiveFilter =
    activeParam === 'true'
      ? true
      : activeParam === 'false'
        ? false
        : undefined;

  const plansQuery = usePlansQuery({
    page,
    limit: 20,
    isActive: isActiveFilter,
  });

  const filteredPlans = useMemo(() => {
    const items = plansQuery.data?.data ?? [];
    const term = search.trim().toLowerCase();
    if (!term) return items;
    return items.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        (p.description?.toLowerCase().includes(term) ?? false),
    );
  }, [plansQuery.data, search]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<PlanItem | null>(null);
  const [toggleTarget, setToggleTarget] = useState<PlanItem | null>(null);
  const [toggleError, setToggleError] = useState<string | null>(null);
  const [defaultTarget, setDefaultTarget] = useState<PlanItem | null>(null);
  const [defaultError, setDefaultError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PlanItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const toggleMutation = useTogglePlanActiveMutation();
  const makeDefaultMutation = useMakeDefaultPlanMutation();
  const deleteMutation = useDeletePlanMutation();

  const handleConfirmToggle = async () => {
    if (!toggleTarget) return;
    setToggleError(null);
    try {
      await toggleMutation.mutateAsync({
        id: toggleTarget.id,
        isActive: !toggleTarget.isActive,
      });
      toast.success(
        toggleTarget.isActive ? 'Plan deactivated' : 'Plan activated',
      );
      setToggleTarget(null);
    } catch (error) {
      const apiErr = normalizeApiError(error);
      if (apiErr.statusCode === 403 || apiErr.statusCode === 404) {
        toast.error(apiErr.messages[0]);
        await queryClient.invalidateQueries({ queryKey: planKeys.all });
        setToggleTarget(null);
        return;
      }
      setToggleError(apiErr.messages[0]);
    }
  };

  const handleConfirmMakeDefault = async () => {
    if (!defaultTarget) return;
    setDefaultError(null);
    try {
      await makeDefaultMutation.mutateAsync(defaultTarget.id);
      toast.success(`"${defaultTarget.name}" is now the default Free Plan`);
      setDefaultTarget(null);
    } catch (error) {
      const apiErr = normalizeApiError(error);
      if (apiErr.statusCode === 403 || apiErr.statusCode === 404) {
        toast.error(apiErr.messages[0]);
        await queryClient.invalidateQueries({ queryKey: planKeys.all });
        setDefaultTarget(null);
        return;
      }
      setDefaultError(apiErr.messages[0]);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError(null);
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(`"${deleteTarget.name}" deleted`);
      setDeleteTarget(null);
    } catch (error) {
      const apiErr = normalizeApiError(error);
      if (apiErr.statusCode === 403 || apiErr.statusCode === 404) {
        toast.error(apiErr.messages[0]);
        await queryClient.invalidateQueries({ queryKey: planKeys.all });
        setDeleteTarget(null);
        return;
      }
      setDeleteError(apiErr.messages[0]);
    }
  };

  const columns: DataTableColumn<PlanItem>[] = [
    {
      key: 'name',
      header: 'Plan',
      cell: (row) => (
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="font-medium">{row.name}</span>
            {row.isDefault && <StatusBadge label="Default" tone="info" />}
          </div>
          {row.description && (
            <p className="max-w-xs truncate text-xs text-muted-foreground">
              {row.description}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Price',
      cell: (row) => (
        <span className="font-medium">
          {formatMoney(row.price, row.currency)}
        </span>
      ),
    },
    {
      key: 'duration',
      header: 'Duration',
      cell: (row) => formatPlanDuration(row.durationDays),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (row) => (
        <StatusBadge
          label={row.isActive ? 'Active' : 'Inactive'}
          tone={row.isActive ? 'success' : 'danger'}
        />
      ),
    },
    {
      key: 'subscribers',
      header: 'Subscribers',
      cell: (row) => row.subscriberCount,
    },
    {
      key: 'limits',
      header: 'Limits Summary',
      cell: (row) => (
        <span className="text-xs text-muted-foreground">
          {summarizePlanLimits(row.limits)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      cell: (row) => {
        const canMakeDefault =
          !row.isDefault && row.isActive && row.price === 0;
        const makeDefaultTitle = row.isDefault
          ? 'Already the default Free Plan'
          : !row.isActive
            ? 'Plan must be active to become the default'
            : row.price !== 0
              ? 'Only free plans (0.00 ETB) can be set as default'
              : 'Make default Free Plan';

        const cannotDeleteReason = row.isDefault
          ? 'The default Free Plan cannot be deleted'
          : row.subscriberCount > 0
            ? 'Plan has subscribers — deactivate it instead of deleting'
            : 'Delete plan';

        return (
          <div className="flex items-center justify-end gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="Edit plan"
              aria-label={`Edit ${row.name}`}
              onClick={() => {
                setEditingPlan(row);
                setFormOpen(true);
              }}
            >
              <Pencil className="h-4 w-4" />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={row.isDefault}
              title={
                row.isDefault
                  ? 'The default Free Plan cannot be deactivated'
                  : row.isActive
                    ? 'Deactivate plan'
                    : 'Activate plan'
              }
              aria-label={`${row.isActive ? 'Deactivate' : 'Activate'} ${row.name}`}
              onClick={() => {
                setToggleError(null);
                setToggleTarget(row);
              }}
            >
              {row.isActive ? (
                <Power
                  className={
                    row.isDefault
                      ? 'h-4 w-4 text-muted-foreground/40'
                      : 'h-4 w-4 text-amber-600'
                  }
                />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              )}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={!canMakeDefault}
              title={makeDefaultTitle}
              aria-label={`Make ${row.name} default`}
              onClick={() => {
                setDefaultError(null);
                setDefaultTarget(row);
              }}
            >
              <Star
                className={
                  canMakeDefault
                    ? 'h-4 w-4 text-blue-600'
                    : 'h-4 w-4 text-muted-foreground/40'
                }
              />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={row.isDefault || row.subscriberCount > 0}
              title={cannotDeleteReason}
              aria-label={`Delete ${row.name}`}
              onClick={() => {
                setDeleteError(null);
                setDeleteTarget(row);
              }}
            >
              <Trash2
                className={
                  row.isDefault || row.subscriberCount > 0
                    ? 'h-4 w-4 text-muted-foreground/40'
                    : 'h-4 w-4 text-destructive'
                }
              />
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscription Plans"
        description="Configure subscription plans, pricing, and content access limits (SUPER_ADMIN only)."
        actions={
          <Button
            onClick={() => {
              setEditingPlan(null);
              setFormOpen(true);
            }}
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Create Plan
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search plans..."
            aria-label="Search plans"
            className="flex h-9 w-full rounded-md border bg-background py-1 pr-3 pl-9 text-sm"
          />
        </div>

        <select
          aria-label="Filter by status"
          value={activeParam}
          onChange={(e) => setParam('isActive', e.target.value || null)}
          className="flex h-9 rounded-md border bg-background px-3 py-1 text-sm"
        >
          <option value="">All statuses</option>
          <option value="true">Active only</option>
          <option value="false">Inactive only</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        data={filteredPlans}
        meta={plansQuery.data?.meta}
        getRowKey={(row) => row.id}
        isLoading={plansQuery.isLoading}
        error={plansQuery.error}
        onRetry={() => void plansQuery.refetch()}
        onPageChange={setPage}
        emptyTitle="No plans found"
        emptyDescription={
          search || activeParam
            ? 'No plans match your current search or filter.'
            : 'Create a subscription plan for students.'
        }
        emptyAction={
          !search && !activeParam ? (
            <Button
              size="sm"
              onClick={() => {
                setEditingPlan(null);
                setFormOpen(true);
              }}
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Create Plan
            </Button>
          ) : undefined
        }
      />

      <PlanFormDialog
        open={formOpen}
        plan={editingPlan}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditingPlan(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setToggleTarget(null);
            setToggleError(null);
          }
        }}
        title={toggleTarget?.isActive ? 'Deactivate Plan' : 'Activate Plan'}
        description={
          toggleTarget?.isActive
            ? `Deactivating "${toggleTarget.name}" hides it from students for new purchases. Existing subscribers keep their subscription until it expires.`
            : `Activating "${toggleTarget?.name}" makes it visible and available for students to purchase.`
        }
        confirmLabel={toggleTarget?.isActive ? 'Deactivate' : 'Activate'}
        variant={toggleTarget?.isActive ? 'destructive' : 'default'}
        isLoading={toggleMutation.isPending}
        errorMessage={toggleError}
        onConfirm={handleConfirmToggle}
      />

      <ConfirmDialog
        open={Boolean(defaultTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDefaultTarget(null);
            setDefaultError(null);
          }
        }}
        title="Change Default Free Plan"
        description={`Making "${defaultTarget?.name}" the default Free Plan will immediately move all students currently on the Free Plan to "${defaultTarget?.name}". Only active plans priced at 0.00 ETB can be set as default.`}
        confirmLabel="Make Default"
        isLoading={makeDefaultMutation.isPending}
        errorMessage={defaultError}
        onConfirm={handleConfirmMakeDefault}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
            setDeleteError(null);
          }
        }}
        title="Delete Plan"
        description={`Are you sure you want to permanently delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete Plan"
        variant="destructive"
        isLoading={deleteMutation.isPending}
        errorMessage={deleteError}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default function PlansPage() {
  return (
    <AuthGuard allowedRoles={['SUPER_ADMIN']}>
      <Suspense fallback={null}>
        <PlansContent />
      </Suspense>
    </AuthGuard>
  );
}
