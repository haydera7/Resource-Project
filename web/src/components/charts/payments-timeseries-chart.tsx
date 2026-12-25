'use client';

import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  formatDecimalMoney,
  formatNumber,
  formatShortAddisDate,
} from '@/lib/report-helpers';
import { PaymentsTimeseriesPoint } from '@/types/reports';
import { ChartCard } from './chart-card';
import { CHART_PALETTE } from './chart-palette';

export interface PaymentsTimeseriesChartProps {
  data?: PaymentsTimeseriesPoint[];
  isLoading?: boolean;
  isError?: boolean;
  error?: unknown;
  onRetry?: () => void;
}

export function PaymentsTimeseriesChart({
  data = [],
  isLoading = false,
  isError = false,
  error,
  onRetry,
}: PaymentsTimeseriesChartProps) {
  const chartData = data.map((point) => ({
    ...point,
    shortDate: formatShortAddisDate(point.date),
    approvedAmountNumeric: Number.parseFloat(point.approvedAmount) || 0,
  }));

  const totalSubmissions = data.reduce((acc, p) => acc + p.submissions, 0);
  const totalApproved = data.reduce((acc, p) => acc + p.approved, 0);
  const isEmpty = data.length === 0;

  const summaryText = isEmpty
    ? 'No payment submissions in the selected date range.'
    : `Showing ${data.length} days in Africa/Addis_Ababa time: ${formatNumber(totalSubmissions)} total submissions and ${formatNumber(totalApproved)} approved payments.`;

  const tableView = (
    <div className="max-h-64 overflow-y-auto rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date (Addis)</TableHead>
            <TableHead className="text-right">Submissions</TableHead>
            <TableHead className="text-right">Approved</TableHead>
            <TableHead className="text-right">Rejected</TableHead>
            <TableHead className="text-right">Approved Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row) => (
            <TableRow key={row.date}>
              <TableCell className="font-medium">{row.date}</TableCell>
              <TableCell className="text-right">
                {formatNumber(row.submissions)}
              </TableCell>
              <TableCell className="text-right">
                {formatNumber(row.approved)}
              </TableCell>
              <TableCell className="text-right">
                {formatNumber(row.rejected)}
              </TableCell>
              <TableCell className="text-right">
                {formatDecimalMoney(row.approvedAmount)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );

  return (
    <ChartCard
      title="Daily Submissions & Approved Revenue"
      description="Counted by submission date (Africa/Addis_Ababa)"
      summaryText={summaryText}
      isLoading={isLoading}
      isError={isError}
      error={error}
      onRetry={onRetry}
      isEmpty={isEmpty}
      emptyMessage="No daily payment data available for the selected range."
      tableView={tableView}
    >
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              className="stroke-border"
              vertical={false}
            />
            <XAxis
              dataKey="shortDate"
              tick={{ fontSize: 12 }}
              className="fill-muted-foreground"
            />
            <YAxis
              yAxisId="count"
              allowDecimals={false}
              tick={{ fontSize: 12 }}
              className="fill-muted-foreground"
              label={{
                value: 'Submissions',
                angle: -90,
                position: 'insideLeft',
                style: { fontSize: 11 },
              }}
            />
            <YAxis
              yAxisId="amount"
              orientation="right"
              tick={{ fontSize: 12 }}
              className="fill-muted-foreground"
              label={{
                value: 'ETB',
                angle: 90,
                position: 'insideRight',
                style: { fontSize: 11 },
              }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--popover)',
                borderColor: 'var(--border)',
                color: 'var(--popover-foreground)',
                borderRadius: '0.5rem',
                fontSize: '0.75rem',
              }}
              formatter={(value, name) => {
                if (name === 'Approved Amount (ETB)') {
                  return [formatDecimalMoney(Number(value ?? 0)), name];
                }
                return [formatNumber(Number(value ?? 0)), name];
              }}
              labelFormatter={(_, payload) => {
                const raw = payload?.[0]?.payload as
                  | { date?: string }
                  | undefined;
                return raw?.date ? `${raw.date} (Addis time)` : '';
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            <Bar
              yAxisId="count"
              dataKey="submissions"
              name="Submissions"
              fill={CHART_PALETTE.blue}
              radius={[4, 4, 0, 0]}
              maxBarSize={36}
            />
            <Line
              yAxisId="amount"
              type="monotone"
              dataKey="approvedAmountNumeric"
              name="Approved Amount (ETB)"
              stroke={CHART_PALETTE.orange}
              strokeWidth={2.5}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
