"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import { CHART_COLOR } from "@/features/stats/constants";
import { formatPercent } from "@/lib/currency";
import { useT } from "@/lib/i18n/I18nProvider";
import type { RetentionCohort } from "@/lib/retention";

const AXIS_TICK = { fontSize: 11, fill: "rgba(255, 255, 255, 0.55)" };
const TOOLTIP_STYLE = {
  background: "rgba(10, 10, 10, 0.92)",
  border: "1px solid rgba(255, 255, 255, 0.15)",
  borderRadius: 8,
  color: "var(--color-white)",
  fontSize: 13
};

export function RetentionChart({
  cohorts,
  emptyMessage,
  loading
}: {
  cohorts: RetentionCohort[];
  emptyMessage: string;
  loading: boolean;
}) {
  const { t, language } = useT();

  if (loading) {
    return (
      <div className="chart-card-loading" role="status" aria-live="polite">
        <span className="chart-card-spinner" aria-hidden />
        <span>{t("common.loading")}</span>
      </div>
    );
  }

  const offsets = cohorts[0]?.retention.length ?? 0;
  const history = Array.from({ length: offsets }, (_, offset) => {
    const values = cohorts
      .map((cohort) => cohort.retention[offset])
      .filter((value): value is number => value !== null);
    const retention =
      values.length > 0
        ? values.reduce((sum, value) => sum + value, 0) / values.length
        : null;
    return {
      period: `M${offset}`,
      retention
    };
  }).filter((point) => point.retention !== null);

  if (history.length === 0) {
    return <p className="chart-card-empty">{emptyMessage}</p>;
  }

  return (
    <div className="chart-card-plot">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={history}
          margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
        >
          <CartesianGrid stroke="rgba(255, 255, 255, 0.08)" vertical={false} />
          <XAxis
            dataKey="period"
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, "auto"]}
            tickFormatter={(value) =>
              formatPercent(Number(value) * 100, language)
            }
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            width={56}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            formatter={(value) => formatPercent(Number(value) * 100, language)}
            labelFormatter={(period) => String(period)}
          />
          <Line
            type="monotone"
            dataKey="retention"
            stroke={CHART_COLOR}
            strokeWidth={2}
            dot={{ r: 3, fill: CHART_COLOR, strokeWidth: 0 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
