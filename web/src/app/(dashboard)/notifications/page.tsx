import { PageHeader } from '@/components/common/page-header';

export default function NotificationsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Send and manage announcements to students."
      />
      <p className="text-sm text-muted-foreground">
        Placeholder page for the Notifications module.
      </p>
    </div>
  );
}
