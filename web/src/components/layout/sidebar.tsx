'use client';

import {
  ChevronDown,
  FolderOpen,
  PieChart,
  School,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { filterNavByRole, NAV_ITEMS, NavItem } from '@/config/navigation';
import { usePendingPaymentsCountQuery } from '@/hooks/use-payments';
import { cn } from '@/lib/utils';
import { Role } from '@/types/auth';

export interface SidebarProps {
  role?: Role;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function groupNavItems(items: NavItem[]) {
  const sections: Array<{ group: string | null; items: NavItem[] }> = [];
  for (const item of items) {
    const groupName = item.group ?? null;
    const last = sections.at(-1);
    if (last && last.group === groupName) {
      last.items.push(item);
    } else {
      sections.push({ group: groupName, items: [item] });
    }
  }
  return sections;
}

const GROUP_ICONS: Record<string, LucideIcon> = {
  'Academic Structure': School,
  Content: FolderOpen,
  Subscriptions: Wallet,
  Reports: PieChart,
};

export function Sidebar({ role, mobileOpen, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const visibleItems = filterNavByRole(NAV_ITEMS, role);
  const sections = useMemo(() => groupNavItems(visibleItems), [visibleItems]);
  const pendingCountQuery = usePendingPaymentsCountQuery(
    role === 'SUPER_ADMIN',
  );
  const pendingCount = pendingCountQuery.data ?? 0;

  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (groupName: string) => {
    setCollapsedGroups((prev) => ({
      ...prev,
      [groupName]: !prev[groupName],
    }));
  };

  const navContent = (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-14 items-center justify-between border-b px-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold tracking-tight"
          onClick={onCloseMobile}
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
            JU
          </span>
          <span className="text-sm">SRMS Admin</span>
        </Link>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <nav className="flex-1 space-y-4 overflow-y-auto p-3 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {sections.map((section, idx) => {
          const groupName = section.group;
          const isCollapsed = groupName ? Boolean(collapsedGroups[groupName]) : false;

          return (
            <div key={groupName ?? `section-${idx}`} className="space-y-1">
              {groupName && (() => {
                const GroupIcon = GROUP_ICONS[groupName];
                return (
                  <button
                    type="button"
                    onClick={() => toggleGroup(groupName)}
                    aria-expanded={!isCollapsed}
                    className="flex w-full items-center justify-between rounded-md px-3 pt-1.5 pb-1 text-left text-xs font-semibold tracking-wider text-muted-foreground uppercase transition-colors hover:bg-accent/60 hover:text-foreground"
                  >
                    <span className="flex items-center gap-2">
                      {GroupIcon && (
                        <GroupIcon className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span>{groupName}</span>
                    </span>
                    <ChevronDown
                      className={cn(
                        'h-3.5 w-3.5 shrink-0 transition-transform duration-150',
                        isCollapsed ? '-rotate-90' : 'rotate-0',
                      )}
                    />
                  </button>
                );
              })()}
              {!isCollapsed && (
                <div className={cn('space-y-1', groupName && 'pl-3')}>
                  {section.items.map((item) => {
                    const isActive =
                      item.href === '/'
                        ? pathname === '/'
                        : pathname.startsWith(item.href);
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onCloseMobile}
                        className={cn(
                          'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="flex-1">{item.title}</span>
                        {item.href === '/payments' && pendingCount > 0 && (
                          <span
                            aria-label={`${pendingCount} pending payments`}
                            className={cn(
                              'rounded-full px-2 py-0.5 text-xs font-semibold',
                              isActive
                                ? 'bg-primary-foreground/20 text-primary-foreground'
                                : 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
                            )}
                          >
                            {pendingCount}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="border-t p-3 text-xs text-muted-foreground">
        Jimma University SRMS
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden border-r bg-card lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col">
        {navContent}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-black/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 flex h-full w-64 flex-col bg-card shadow-lg">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
