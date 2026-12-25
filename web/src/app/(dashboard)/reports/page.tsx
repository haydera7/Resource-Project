import { PageHeader } from '@/components/common/page-header';

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="View usage, content, and system statistics."
      />
      <p className="text-sm text-muted-foreground">
        Placeholder page for the Reports module.
      </p>
    </div>
  );
}
