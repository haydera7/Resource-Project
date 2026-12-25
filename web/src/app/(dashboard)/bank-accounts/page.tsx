'use client';

import { useQueryClient } from '@tanstack/react-query';
import {
  Check,
  CheckCircle2,
  Copy,
  History,
  Pencil,
  Plus,
  Power,
  Search,
  Trash2,
} from 'lucide-react';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { BankAccountAuditDrawer } from '@/components/bank-accounts/bank-account-audit-drawer';
import { BankAccountFormDialog } from '@/components/bank-accounts/bank-account-form-dialog';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { DataTable, DataTableColumn } from '@/components/common/data-table';
import { PageHeader } from '@/components/common/page-header';
import { StatusBadge, StatusTone } from '@/components/common/status-badge';
import { AuthGuard } from '@/components/layout/auth-guard';
import { Button } from '@/components/ui/button';
import {
  bankAccountKeys,
  useBankAccountsQuery,
  useDeleteBankAccountMutation,
  useToggleBankAccountStatusMutation,
} from '@/hooks/use-bank-accounts';
import { useDebounce } from '@/hooks/use-debounce';
import { useUrlTableState } from '@/hooks/use-url-table-state';
import { normalizeApiError } from '@/lib/api-client';
import { BANK_ACCOUNT_TYPE_LABELS } from '@/lib/bank-account-helpers';
import {
  BankAccountItem,
  BankAccountStatus,
  BankAccountType,
} from '@/types/bank-accounts';

const TYPE_TONE: Record<BankAccountType, StatusTone> = {
  BANK: 'info',
  MOBILE_MONEY: 'warning',
  OTHER: 'neutral',
};

function BankAccountsContent() {
  const queryClient = useQueryClient();
  const { page, search, getParam, setParam, setPage, setSearch } =
    useUrlTableState();

  const statusParam = getParam('status') as BankAccountStatus | '';
  const typeParam = getParam('type') as BankAccountType | '';

  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebounce(searchInput, 350);

  useEffect(() => {
    if (debouncedSearch !== search) {
      setSearch(debouncedSearch);
    }
  }, [debouncedSearch, search, setSearch]);

  const accountsQuery = useBankAccountsQuery({
    page,
    limit: 20,
    search: search || undefined,
    status: statusParam || undefined,
    type: typeParam || undefined,
  });

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<BankAccountItem | null>(
    null,
  );
  const [auditAccount, setAuditAccount] = useState<BankAccountItem | null>(
    null,
  );
  const [toggleTarget, setToggleTarget] = useState<BankAccountItem | null>(
    null,
  );
  const [toggleError, setToggleError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BankAccountItem | null>(
    null,
  );
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const toggleMutation = useToggleBankAccountStatusMutation();
  const deleteMutation = useDeleteBankAccountMutation();

  const activeCountInLoaded = useMemo(
    () =>
      (accountsQuery.data?.data ?? []).filter((a) => a.status === 'ACTIVE')
        .length,
    [accountsQuery.data],
  );

  const handleCopy = async (account: BankAccountItem) => {
    try {
      await navigator.clipboard.writeText(account.accountNumber);
      setCopiedId(account.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === account.id ? null : prev));
      }, 2000);
    } catch {
      toast.error('Failed to copy account number');
    }
  };

  const handleConfirmToggle = async () => {
    if (!toggleTarget) return;
    setToggleError(null);
    const willActivate = toggleTarget.status === 'INACTIVE';
    try {
      await toggleMutation.mutateAsync({
        id: toggleTarget.id,
        activate: willActivate,
      });
      toast.success(
        willActivate ? 'Bank account activated' : 'Bank account deactivated',
      );
      setToggleTarget(null);
    } catch (error) {
      const apiErr = normalizeApiError(error);
      if (apiErr.statusCode === 403 || apiErr.statusCode === 404) {
        toast.error(apiErr.messages[0]);
        await queryClient.invalidateQueries({ queryKey: bankAccountKeys.all });
        setToggleTarget(null);
        return;
      }
      setToggleError(apiErr.messages[0]);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError(null);
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(`"${deleteTarget.bankName}" deleted`);
      setDeleteTarget(null);
    } catch (error) {
      const apiErr = normalizeApiError(error);
      if (apiErr.statusCode === 403 || apiErr.statusCode === 404) {
        toast.error(apiErr.messages[0]);
        await queryClient.invalidateQueries({ queryKey: bankAccountKeys.all });
        setDeleteTarget(null);
        return;
      }
      setDeleteError(apiErr.messages[0]);
    }
  };

  const columns: DataTableColumn<BankAccountItem>[] = [
    {
      key: 'bankName',
      header: 'Bank / Institution',
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{row.bankName}</p>
          {row.instructions && (
            <p className="max-w-xs truncate text-xs text-muted-foreground">
              {row.instructions}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'holderName',
      header: 'Holder Name',
      cell: (row) => row.holderName,
    },
    {
      key: 'accountNumber',
      header: 'Account Number',
      cell: (row) => (
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-sm">{row.accountNumber}</span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs"
            aria-label={`Copy account number ${row.accountNumber}`}
            onClick={() => void handleCopy(row)}
          >
            {copiedId === row.id ? (
              <>
                <Check className="mr-1 h-3.5 w-3.5 text-emerald-600" />
                <span className="text-emerald-600">Copied</span>
              </>
            ) : (
              <Copy className="h-3.5 w-3.5 text-muted-foreground" />
            )}
          </Button>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      cell: (row) => (
        <StatusBadge
          label={BANK_ACCOUNT_TYPE_LABELS[row.type]}
          tone={TYPE_TONE[row.type]}
        />
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (row) => (
        <StatusBadge
          label={row.status === 'ACTIVE' ? 'Active' : 'Inactive'}
          tone={row.status === 'ACTIVE' ? 'success' : 'danger'}
        />
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      cell: (row) => (
        <span className="text-xs text-muted-foreground">
          {new Date(row.createdAt).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      cell: (row) => (
        <div className="flex items-center justify-end gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Audit history"
            aria-label={`View audit history for ${row.bankName}`}
            onClick={() => setAuditAccount(row)}
          >
            <History className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Edit account"
            aria-label={`Edit ${row.bankName}`}
            onClick={() => {
              setEditingAccount(row);
              setFormOpen(true);
            }}
          >
            <Pencil className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            title={
              row.status === 'ACTIVE'
                ? 'Deactivate account'
                : 'Activate account'
            }
            aria-label={`${row.status === 'ACTIVE' ? 'Deactivate' : 'Activate'} ${row.bankName}`}
            onClick={() => {
              setToggleError(null);
              setToggleTarget(row);
            }}
          >
            {row.status === 'ACTIVE' ? (
              <Power className="h-4 w-4 text-amber-600" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            )}
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Delete account"
            aria-label={`Delete ${row.bankName}`}
            onClick={() => {
              setDeleteError(null);
              setDeleteTarget(row);
            }}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  const isDeactivatingLastActive =
    toggleTarget?.status === 'ACTIVE' && activeCountInLoaded <= 1;

  const hasFilters = Boolean(search || statusParam || typeParam);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Receiving Bank Accounts"
        description="Manage bank and mobile money accounts shown to students for subscription payments (SUPER_ADMIN only)."
        actions={
          <Button
            onClick={() => {
              setEditingAccount(null);
              setFormOpen(true);
            }}
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Add Account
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
            placeholder="Search bank, holder, or number..."
            aria-label="Search bank accounts"
            className="flex h-9 w-full rounded-md border bg-background py-1 pr-3 pl-9 text-sm"
          />
        </div>

        <select
          aria-label="Filter by status"
          value={statusParam}
          onChange={(e) => setParam('status', e.target.value || null)}
          className="flex h-9 rounded-md border bg-background px-3 py-1 text-sm"
        >
          <option value="">All statuses</option>
          <option value="ACTIVE">Active only</option>
          <option value="INACTIVE">Inactive only</option>
        </select>

        <select
          aria-label="Filter by type"
          value={typeParam}
          onChange={(e) => setParam('type', e.target.value || null)}
          className="flex h-9 rounded-md border bg-background px-3 py-1 text-sm"
        >
          <option value="">All types</option>
          <option value="BANK">Bank</option>
          <option value="MOBILE_MONEY">Mobile Money</option>
          <option value="OTHER">Other</option>
        </select>

        {hasFilters && (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setSearchInput('');
              setSearch('');
              setParam('status', null);
              setParam('type', null);
            }}
          >
            Clear filters
          </Button>
        )}
      </div>

      <DataTable
        columns={columns}
        data={accountsQuery.data?.data ?? []}
        meta={accountsQuery.data?.meta}
        getRowKey={(row) => row.id}
        isLoading={accountsQuery.isLoading}
        error={accountsQuery.error}
        onRetry={() => void accountsQuery.refetch()}
        onPageChange={setPage}
        emptyTitle="No receiving bank accounts found"
        emptyDescription={
          hasFilters
            ? 'Try adjusting or clearing your search and filters.'
            : 'Add a receiving bank or mobile money account so students can submit payments.'
        }
        emptyAction={
          !hasFilters ? (
            <Button
              size="sm"
              onClick={() => {
                setEditingAccount(null);
                setFormOpen(true);
              }}
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Add Account
            </Button>
          ) : undefined
        }
      />

      <BankAccountFormDialog
        open={formOpen}
        account={editingAccount}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditingAccount(null);
        }}
      />

      <BankAccountAuditDrawer
        account={auditAccount}
        onClose={() => setAuditAccount(null)}
      />

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setToggleTarget(null);
            setToggleError(null);
          }
        }}
        title={
          toggleTarget?.status === 'ACTIVE'
            ? 'Deactivate Bank Account'
            : 'Activate Bank Account'
        }
        description={
          toggleTarget?.status === 'ACTIVE'
            ? `Deactivating "${toggleTarget.bankName}" (${toggleTarget.accountNumber}) hides it from students for new payments. Pending payments already submitted are not affected.${
                isDeactivatingLastActive
                  ? ' Warning: This will leave no active receiving accounts — students will not be able to pay until an account is activated.'
                  : ''
              }`
            : `Activating "${toggleTarget?.bankName}" (${toggleTarget?.accountNumber}) makes it visible to students for new payments.`
        }
        confirmLabel={
          toggleTarget?.status === 'ACTIVE' ? 'Deactivate' : 'Activate'
        }
        variant={toggleTarget?.status === 'ACTIVE' ? 'destructive' : 'default'}
        isLoading={toggleMutation.isPending}
        errorMessage={toggleError}
        onConfirm={handleConfirmToggle}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
            setDeleteError(null);
          }
        }}
        title="Delete Bank Account"
        description={`Are you sure you want to delete "${deleteTarget?.bankName}" (${deleteTarget?.accountNumber})? Deactivating is usually better when stopping use of an account. Submitted payments keep their own copy of the account details.`}
        confirmLabel="Delete Account"
        variant="destructive"
        isLoading={deleteMutation.isPending}
        errorMessage={deleteError}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default function BankAccountsPage() {
  return (
    <AuthGuard allowedRoles={['SUPER_ADMIN']}>
      <Suspense fallback={null}>
        <BankAccountsContent />
      </Suspense>
    </AuthGuard>
  );
}
