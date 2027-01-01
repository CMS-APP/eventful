"use client";

import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import { CHART_COLOR } from "@/features/admin/constants";
import { formatPercent } from "@/lib/currency";
import { formatUtcDate } from "@/lib/dates";

const AXIS_TICK = { fontSize: 11, fill: "rgba(255, 255, 255, 0.55)" };
const INCOMPLETE_OPACITY = 0.35;
const AVERAGE_MONTHS = 3;
const AVERAGE_COLOR = "var(--color-white)";
const AVERAGE_OPACITY = 0.6;
const TOOLTIP_STYLE = {
  background: "rgba(10, 10, 10, 0.92)",
  border: "1px solid rgba(255, 255, 255, 0.15)",
  borderRadius: 8,
  color: "var(--color-white)",
  fontSize: 13,
  padding: "8px 12px"
};

function withAverage<T extends { incomplete: boolean; rate: number }>(
  months: T[]
) {
  return months.map((month, index) => {
    if (month.incomplete) return { ...month, average: null };
    const window = months
      .slice(0, index + 1)
      .filter((candidate) => !candidate.incomplete)
      .slice(-AVERAGE_MONTHS)
      .map((candidate) => candidate.rate);
    return {
      ...month,
      average: window.reduce((sum, value) => sum + value, 0) / window.length
    };
  });
}

function formatMonth(date: string) {
  return formatUtcDate(date, { month: "short", year: "2-digit" });
}

function formatLongMonth(date: string) {
  return formatUtcDate(date, { month: "long", year: "numeric" });
}

export function MonthlyRateChart<
  T extends { date: string; incomplete: boolean }
>({
  months,
  rate,
  details,
  emptyMessage,
  loading
}: {
  months: T[];
  rate: (month: T) => number;
  details: (month: T) => string;
  emptyMessage: string;
  loading: boolean;
}) {
  if (loading) {
    return (
      <div className="chart-card-loading">
        <span className="chart-card-spinner" />
        <span>Loading...</span>
      </div>
    );
  }

  if (months.length === 0) {
    return <p className="chart-card-empty">{emptyMessage}</p>;
  }

  const data = withAverage(
    months.map((month) => ({ ...month, rate: rate(month) }))
  );
  const lastComplete = data.findLast((month) => !month.incomplete);

  function renderTooltip({
    active,
    payload
  }: {
    active?: boolean;
    payload?: readonly unknown[];
  }) {
    if (!active || !payload || payload.length === 0) return null;
    const month = (
      payload[0] as { payload: T & { rate: number; average: number | null } }
    ).payload;

    return (
      <div style={TOOLTIP_STYLE}>
        <div>
          {formatLongMonth(month.date)}
          {month.incomplete && " (in progress)"}
        </div>
        <div>{formatPercent(month.rate)}</div>
        {month.average !== null && (
          <div style={{ opacity: 0.75 }}>
            {AVERAGE_MONTHS}-month avg: {formatPercent(month.average)}
          </div>
        )}
        <div style={{ opacity: 0.75 }}>{details(month)}</div>
      </div>
    );
  }

  return (
    <div className="chart-card-body">
      {lastComplete && (
        <div className="chart-card-summary">
          <span className="chart-card-summary-value">
            {formatPercent(lastComplete.rate)}
          </span>
          <span className="chart-card-summary-label">
            {formatLongMonth(lastComplete.date)}
          </span>
          {lastComplete.average !== null && (
            <span className="chart-card-average">
              <span
                className="chart-card-average-swatch"
                style={{ background: AVERAGE_COLOR, opacity: AVERAGE_OPACITY }}
              />
              {AVERAGE_MONTHS}-month avg {formatPercent(lastComplete.average)}
            </span>
          )}
        </div>
      )}
      <div className="chart-card-plot">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
          >
            <CartesianGrid
              stroke="rgba(255, 255, 255, 0.08)"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              tickFormatter={formatMonth}
              tick={AXIS_TICK}
              axisLine={false}
              tickLine={false}
              minTickGap={8}
            />
            <YAxis
              tickFormatter={(value) => formatPercent(Number(value), 0)}
              tick={AXIS_TICK}
              axisLine={false}
              tickLine={false}
              width={48}
            />
            <Tooltip
              content={renderTooltip}
              cursor={{ fill: "rgba(255, 255, 255, 0.05)" }}
            />
            <Bar dataKey="rate" radius={[4, 4, 0, 0]}>
              {data.map((month) => (
                <Cell
                  key={month.date}
                  fill={CHART_COLOR}
                  fillOpacity={month.incomplete ? INCOMPLETE_OPACITY : 1}
                />
              ))}
            </Bar>
            <Line
              type="monotone"
              dataKey="average"
              stroke={AVERAGE_COLOR}
              strokeOpacity={AVERAGE_OPACITY}
              strokeWidth={2}
              dot={false}
              activeDot={false}
              connectNulls={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <p className="chart-card-footnote">
        Faded bars are months still in progress
      </p>
    </div>
  );
}
