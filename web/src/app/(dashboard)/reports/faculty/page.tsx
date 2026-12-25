'use client';

import { Building2 } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { FacultyAsyncSelect } from '@/components/academic/faculty-async-select';
import { PageHeader } from '@/components/common/page-header';
import { FacultyOverviewView } from '@/components/reports/faculty-overview-view';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/providers/auth-provider';

export default function FacultyStatisticsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlFacultyId = searchParams.get('facultyId') ?? '';

  const handleFacultyChange = (nextId: string) => {
    const next = new URLSearchParams(searchParams.toString());
    if (nextId) {
      next.set('facultyId', nextId);
    } else {
      next.delete('facultyId');
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  if (user?.role === 'ADMIN') {
    return (
      <FacultyOverviewView
        facultyId={urlFacultyId || undefined}
        title="Faculty Statistics"
        description="Resource, examination, and usage statistics for your assigned faculty."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-0.5">
          <p className="text-sm font-medium">Select Faculty</p>
          <p className="text-xs text-muted-foreground">
            Choose a faculty to inspect its resources, examinations, and top
            accessed content.
          </p>
        </div>
        <div className="w-full sm:w-72">
          <FacultyAsyncSelect
            value={urlFacultyId}
            onChange={handleFacultyChange}
            placeholder="Choose a faculty..."
          />
        </div>
      </div>

      {!urlFacultyId ? (
        <>
          <PageHeader
            title="Faculty Statistics"
            description="Select a faculty above to load its statistics."
          />
          <Card>
            <CardContent className="flex min-h-48 flex-col items-center justify-center gap-2 py-8 text-center">
              <Building2 className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm font-medium">No faculty selected</p>
              <p className="max-w-sm text-xs text-muted-foreground">
                Pick a faculty from the dropdown above to view department,
                course, resource, examination, and usage metrics.
              </p>
            </CardContent>
          </Card>
        </>
      ) : (
        <FacultyOverviewView
          facultyId={urlFacultyId}
          title="Faculty Statistics"
          description="Resource, examination, and usage statistics for the selected faculty."
        />
      )}
    </div>
  );
}
