'use client';

import { AlertCircle, History, RefreshCw, X } from 'lucide-react';
import { useState } from 'react';
import { StatusBadge, StatusTone } from '@/components/common/status-badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useBankAccountAuditLogsQuery } from '@/hooks/use-bank-accounts';
import { normalizeApiError } from '@/lib/api-client';
import { formatAuditChangesSummary } from '@/lib/bank-account-helpers';
import {
  BankAccountAuditAction,
  BankAccountItem,
} from '@/types/bank-accounts';

export interface BankAccountAuditDrawerProps {
  account: BankAccountItem | null;
  onClose: () => void;
}

const ACTION_TONE: Record<BankAccountAuditAction, StatusTone> = {
  CREATED: 'info',
  UPDATED: 'warning',
  ACTIVATED: 'success',
  DEACTIVATED: 'danger',
  DELETED: 'danger',
};

export function BankAccountAuditDrawer({
  account,
  onClose,
}: BankAccountAuditDrawerProps) {
  const [page, setPage] = useState(1);

  const auditQuery = useBankAccountAuditLogsQuery(account?.id ?? null, {
    page,
    limit: 15,
  });

  if (!account) return null;

  const items = auditQuery.data?.data ?? [];
  const meta = auditQuery.data?.meta;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-label={`Audit history for ${account.bankName}`}
    >
      <div className="flex h-full w-full max-w-md flex-col border-l bg-background shadow-xl">
        <div className="flex items-start justify-between border-b p-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-primary" />
              <h2 className="truncate text-base font-semibold">
                Audit History
              </h2>
            </div>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {account.bankName} · {account.accountNumber}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close audit drawer"
            onClick={() => {
              setPage(1);
              onClose();
            }}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {auditQuery.isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="space-y-2 rounded-md border p-3">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              ))}
            </div>
          ) : auditQuery.isError ? (
            <div className="flex flex-col items-center justify-center rounded-md border border-destructive/30 bg-destructive/5 p-6 text-center">
              <AlertCircle className="mb-2 h-6 w-6 text-destructive" />
              <p className="text-sm text-destructive">
                {normalizeApiError(auditQuery.error).messages[0]}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => void auditQuery.refetch()}
              >
                <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                Retry
              </Button>
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-md border p-6 text-center text-sm text-muted-foreground">
              No audit log entries recorded for this account yet.
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => {
                const summaries = formatAuditChangesSummary(
                  item.action,
                  item.changes,
                );
                return (
                  <div key={item.id} className="rounded-md border p-3">
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge
                        label={item.action}
                        tone={ACTION_TONE[item.action]}
                      />
                      <span className="text-xs text-muted-foreground">
                        {new Date(item.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      By:{' '}
                      <span className="font-medium text-foreground">
                        {item.actor?.fullName ?? item.actorId.slice(0, 8)}
                      </span>
                    </p>
                    <ul className="mt-2 space-y-1 border-t pt-2 text-xs">
                      {summaries.map((line, i) => (
                        <li key={i} className="text-foreground">
                          {line}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {meta && meta.totalPages > 1 && (
          <div className="flex items-center justify-between border-t p-3 text-xs">
            <span className="text-muted-foreground">
              Page {meta.page} of {meta.totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!meta.hasPreviousPage}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!meta.hasNextPage}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
