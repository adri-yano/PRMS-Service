"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, AlertCircle, RefreshCw, TrendingUp, BarChart3 } from "lucide-react";
import { useDashboardTrends } from "@/features/prms/hooks/use-dashboard";
import type { ProcurementTrendPoint } from "@/lib/prms-api";

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Converts a "YYYY-MM" string from the backend into a short display label.
 * Example: "2026-01" → "Jan 26"
 */
function periodLabel(period: string): string {
  const [year, month] = period.split("-").map(Number);
  const d = new Date(year, month - 1, 1);
  return d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
}

/** Maps backend data points to the shape Recharts expects. */
function toChartData(points: ProcurementTrendPoint[]) {
  return points.map((p) => ({
    period: periodLabel(p.period),
    count: p.count,
    rawPeriod: p.period,
  }));
}

// ─── Custom tooltip ───────────────────────────────────────────────────────────

interface TooltipPayload {
  value: number;
  payload: { rawPeriod: string };
}

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayload[];
}) {
  if (!active || !payload?.length) return null;
  const { value, payload: data } = payload[0];
  return (
    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-lg">
      <p className="text-xs font-semibold text-gray-500">{data.rawPeriod}</p>
      <p className="text-sm font-bold text-gray-900">
        {value} requisition{value !== 1 ? "s" : ""}
      </p>
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

interface Props {
  months?: number;
}

/**
 * ProcurementTrendChart
 *
 * Displays monthly purchase-requisition counts fetched from
 * GET /api/v1/dashboard/trends — real PostgreSQL data, no mock values.
 *
 * States handled:
 * - Loading  → spinner
 * - Error    → error message + retry button
 * - Empty    → "No data available" message
 * - Data     → line chart
 */
export function ProcurementTrendChart({ months = 6 }: Props) {
  const { data: response, isLoading, isError, refetch } = useDashboardTrends(months);

  return (
    <Card className="border border-gray-200 bg-white">
      <CardHeader className="pb-2 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#c1121f]">
              <TrendingUp className="h-4 w-4 text-white" />
            </div>
            <div>
              <CardTitle className="text-sm font-semibold text-gray-900">
                Procurement Requests Over Time
              </CardTitle>
              <p className="text-xs text-gray-400 mt-0.5">
                Monthly purchase requisitions — last {months} months · live from PostgreSQL
              </p>
            </div>
          </div>
          {isError && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs text-gray-500"
              onClick={() => refetch()}
            >
              <RefreshCw className="h-3.5 w-3.5 mr-1" />Retry
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="pt-4">
        {/* Loading */}
        {isLoading && (
          <div className="flex h-48 items-center justify-center gap-2 text-sm text-gray-500">
            <Loader2 className="h-4 w-4 animate-spin text-[#c1121f]" />
            Loading procurement data…
          </div>
        )}

        {/* Error */}
        {!isLoading && isError && (
          <div className="flex h-48 flex-col items-center justify-center gap-3">
            <AlertCircle className="h-8 w-8 text-red-400" />
            <p className="text-sm text-gray-500">Unable to load procurement trend data.</p>
            <Button variant="outline" size="sm" className="h-8 border-gray-300" onClick={() => refetch()}>
              <RefreshCw className="h-3.5 w-3.5 mr-1.5" />Try again
            </Button>
          </div>
        )}

        {/* Empty */}
        {!isLoading && !isError && (!response?.data || response.data.length === 0) && (
          <div className="flex h-48 flex-col items-center justify-center gap-2">
            <BarChart3 className="h-10 w-10 text-gray-300" />
            <p className="text-sm font-medium text-gray-500">No data available.</p>
            <p className="text-xs text-gray-400">
              Purchase requisitions will appear here once created.
            </p>
          </div>
        )}

        {/* All-zero check — data exists but every count is 0 */}
        {!isLoading && !isError && response?.data && response.data.length > 0 &&
          response.data.every((p) => p.count === 0) && (
          <div className="flex h-48 flex-col items-center justify-center gap-2">
            <BarChart3 className="h-10 w-10 text-gray-300" />
            <p className="text-sm font-medium text-gray-500">No purchase requests in this period.</p>
            <p className="text-xs text-gray-400">
              The chart will populate as requisitions are created.
            </p>
          </div>
        )}

        {/* Chart — only when there is at least one non-zero count */}
        {!isLoading && !isError && response?.data && response.data.length > 0 &&
          response.data.some((p) => p.count > 0) && (
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={toChartData(response.data)}
                margin={{ top: 4, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="period"
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  axisLine={false}
                  tickLine={false}
                  width={28}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#c1121f"
                  strokeWidth={2}
                  dot={{ r: 4, fill: "#c1121f", strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: "#c1121f", strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Summary row — only when data loaded */}
        {!isLoading && !isError && response?.data && response.data.length > 0 && (
          <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
            <span className="text-xs text-gray-400">
              Total in period:{" "}
              <span className="font-semibold text-gray-700">
                {response.data.reduce((s, p) => s + p.count, 0)} requisitions
              </span>
            </span>
            <span className="text-xs text-gray-400">
              {response.data[0]?.period} – {response.data[response.data.length - 1]?.period}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
