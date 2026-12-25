'use client';

import { FacultyOverviewView } from '@/components/reports/faculty-overview-view';
import { SuperAdminDashboardView } from '@/components/reports/super-admin-dashboard-view';
import { useAuth } from '@/providers/auth-provider';

export function DashboardClient() {
  const { user } = useAuth();

  if (user?.role === 'ADMIN') {
    return (
      <FacultyOverviewView
        title="Dashboard"
        description="Resource, examination, and usage statistics for your assigned faculty."
      />
    );
  }

  return <SuperAdminDashboardView />;
}
