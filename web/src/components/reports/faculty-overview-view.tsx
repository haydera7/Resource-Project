'use client';

import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  FileText,
  GraduationCap,
  RefreshCw,
} from 'lucide-react';
import Link from 'next/link';
import { BreakdownBarChart } from '@/components/charts/breakdown-bar-chart';
import { PageHeader } from '@/components/common/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useFacultyOverviewQuery } from '@/hooks/use-reports';
import { formatDateTime } from '@/lib/payment-helpers';
import { formatNumber } from '@/lib/report-helpers';
import { TopOpenedItem } from '@/types/reports';
import { KpiGridSkeleton, SectionErrorCard } from './section-state';

export interface FacultyOverviewViewProps {
  facultyId?: string;
  title?: string;
  description?: string;
  headerActions?: React.ReactNode;
}

function TopOpenedTable({
  title,
  emptyLabel,
  items,
}: {
  title: string;
  emptyLabel: string;
  items: TopOpenedItem[];
}) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>
          Ranked by total opens across student subscriptions
        </CardDescription>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
            {emptyLabel}
          </p>
        ) : (
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead className="text-right">Distinct Students</TableHead>
                  <TableHead className="text-right">Total Opens</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.title}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {item.department}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatNumber(item.distinctStudents)}
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      {formatNumber(item.totalOpens)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function FacultyOverviewView({
  facultyId,
  title = 'Faculty Statistics',
  description = 'Resource, examination, and usage statistics for the faculty.',
  headerActions,
}: FacultyOverviewViewProps) {
  const query = useFacultyOverviewQuery(facultyId, true);
  const data = query.data;

  const updatedAtLabel = query.dataUpdatedAt
    ? formatDateTime(new Date(query.dataUpdatedAt))
    : null;

  const conversionFailedTotal =
    (data?.resources.conversionFailed ?? 0) +
    (data?.examinations.conversionFailed ?? 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title={data?.faculty.name ? `${title} — ${data.faculty.name}` : title}
        description={description}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {updatedAtLabel && (
              <span className="text-xs text-muted-foreground">
                Updated at {updatedAtLabel}
              </span>
            )}
            {headerActions}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => query.refetch()}
              disabled={query.isFetching}
            >
              <RefreshCw
                className={`mr-1.5 h-3.5 w-3.5 ${query.isFetching ? 'animate-spin' : ''}`}
              />
              Refresh
            </Button>
          </div>
        }
      />

      {query.isLoading ? (
        <KpiGridSkeleton count={4} />
      ) : query.isError ? (
        <SectionErrorCard
          title="Faculty overview"
          error={query.error}
          onRetry={() => query.refetch()}
        />
      ) : data ? (
        <>
          {conversionFailedTotal > 0 && (
            <Card className="border-amber-500/50 bg-amber-500/10">
              <CardContent className="flex flex-col items-start justify-between gap-3 py-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold">
                      Document conversion failures detected
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatNumber(data.resources.conversionFailed)} resource(s)
                      and {formatNumber(data.examinations.conversionFailed)}{' '}
                      examination(s) failed PDF conversion.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {data.resources.conversionFailed > 0 && (
                    <Link href="/resources?conversionStatus=FAILED">
                      <Button size="sm" variant="outline">
                        View Failed Resources
                      </Button>
                    </Link>
                  )}
                  {data.examinations.conversionFailed > 0 && (
                    <Link href="/examinations?conversionStatus=FAILED">
                      <Button size="sm" variant="outline">
                        View Failed Exams
                      </Button>
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Departments
                </CardTitle>
                <GraduationCap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatNumber(data.departmentsCount)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Active academic departments
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Courses
                </CardTitle>
                <BookMarked className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatNumber(data.coursesCount)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Registered across departments
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Resources
                </CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatNumber(data.resources.total)}
                </div>
                <div className="mt-1 flex flex-wrap gap-1.5 text-xs">
                  <Badge variant="secondary">
                    {formatNumber(data.resources.published)} published
                  </Badge>
                  <Badge variant="outline">
                    {formatNumber(data.resources.draft)} draft
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Examinations
                </CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatNumber(data.examinations.total)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Past exam papers uploaded
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <BreakdownBarChart
              title="Resources by Category"
              items={data.resources.byCategory.map((c) => ({
                label: c.categoryName,
                count: c.count,
              }))}
              colorIndex={0}
            />
            <BreakdownBarChart
              title="Resources by File Kind"
              items={data.resources.byFileKind.map((k) => ({
                label: k.fileKind,
                count: k.count,
              }))}
              colorIndex={1}
            />
            <BreakdownBarChart
              title="Resources by Department"
              items={data.resources.byDepartment.map((d) => ({
                label: d.departmentName,
                count: d.count,
              }))}
              colorIndex={2}
            />
            <BreakdownBarChart
              title="Examinations by Year"
              items={data.examinations.byYear.map((y) => ({
                label: String(y.year),
                count: y.count,
              }))}
              colorIndex={3}
            />
            <BreakdownBarChart
              title="Examinations by Type"
              items={data.examinations.byType.map((t) => ({
                label: t.type,
                count: t.count,
              }))}
              colorIndex={4}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <TopOpenedTable
              title="Most Opened Resources (Top 10)"
              emptyLabel="No resource opens recorded yet."
              items={data.topResources}
            />
            <TopOpenedTable
              title="Most Opened Examinations (Top 10)"
              emptyLabel="No examination opens recorded yet."
              items={data.topExaminations}
            />
          </div>
        </>
      ) : null}
    </div>
  );
}
