'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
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
import { formatNumber } from '@/lib/report-helpers';
import { ChartCard } from './chart-card';
import { CHART_PALETTE, CHART_SERIES_COLORS } from './chart-palette';

export interface BreakdownDatum {
  label: string;
  count: number;
}

export interface BreakdownBarChartProps {
  title: string;
  description?: string;
  items: BreakdownDatum[];
  valueLabel?: string;
  isLoading?: boolean;
  isError?: boolean;
  error?: unknown;
  onRetry?: () => void;
  emptyMessage?: string;
  colorIndex?: number;
}

export function BreakdownBarChart({
  title,
  description,
  items,
  valueLabel = 'Count',
  isLoading = false,
  isError = false,
  error,
  onRetry,
  emptyMessage = 'No items to display.',
  colorIndex = 0,
}: BreakdownBarChartProps) {
  const total = items.reduce((sum, item) => sum + item.count, 0);
  const top = [...items].sort((a, b) => b.count - a.count)[0];
  const isEmpty = items.length === 0;
  const barColor =
    CHART_SERIES_COLORS[colorIndex % CHART_SERIES_COLORS.length] ??
    CHART_PALETTE.blue;

  const summaryText = isEmpty
    ? emptyMessage
    : `${items.length} groups totaling ${formatNumber(total)}.${top ? ` Highest: ${top.label} (${formatNumber(top.count)}).` : ''}`;

  const tableView = (
    <div className="max-h-60 overflow-y-auto rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Group</TableHead>
            <TableHead className="text-right">{valueLabel}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.label}>
              <TableCell className="font-medium">{item.label}</TableCell>
              <TableCell className="text-right">
                {formatNumber(item.count)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );

  return (
    <ChartCard
      title={title}
      description={description}
      summaryText={summaryText}
      isLoading={isLoading}
      isError={isError}
      error={error}
      onRetry={onRetry}
      isEmpty={isEmpty}
      emptyMessage={emptyMessage}
      tableView={tableView}
    >
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={items}
            margin={{ top: 18, right: 12, left: 0, bottom: 24 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              className="stroke-border"
              vertical={false}
            />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11 }}
              interval={0}
              angle={items.length > 4 ? -20 : 0}
              textAnchor={items.length > 4 ? 'end' : 'middle'}
              height={items.length > 4 ? 52 : 30}
              className="fill-muted-foreground"
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11 }}
              className="fill-muted-foreground"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--popover)',
                borderColor: 'var(--border)',
                color: 'var(--popover-foreground)',
                borderRadius: '0.5rem',
                fontSize: '0.75rem',
              }}
              formatter={(value) => [formatNumber(Number(value ?? 0)), valueLabel]}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={44}>
              {items.map((entry) => (
                <Cell key={entry.label} fill={barColor} />
              ))}
              <LabelList
                dataKey="count"
                position="top"
                formatter={(val) => formatNumber(Number(val ?? 0))}
                style={{ fontSize: 11, fill: 'currentColor' }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
