'use client';

import { LogOut, Menu, Moon, Sun, User } from 'lucide-react';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { StatusBadge } from '@/components/common/status-badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/providers/auth-provider';

export interface TopbarProps {
  onOpenMobileMenu: () => void;
}

export function Topbar({ onOpenMobileMenu }: TopbarProps) {
  const { user, logout } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();

  const handleToggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b bg-card px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <span className="hidden text-sm font-medium text-muted-foreground sm:inline">
          Administration Portal
        </span>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {user && (
          <>
            <StatusBadge
              label={user.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Faculty Admin'}
              tone={user.role === 'SUPER_ADMIN' ? 'info' : 'neutral'}
            />
            <Link
              href="/profile"
              className="hidden items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium hover:bg-accent sm:inline-flex"
            >
              <User className="h-4 w-4 text-muted-foreground" />
              <span>{user.fullName}</span>
            </Link>
          </>
        )}

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={handleToggleTheme}
          aria-label="Toggle color theme"
        >
          <Sun className="h-4 w-4 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
          <Moon className="absolute h-4 w-4 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => void logout()}
          aria-label="Sign out"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Sign out</span>
        </Button>
      </div>
    </header>
  );
}
