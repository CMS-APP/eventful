"use client";

import { CHART_COLOR } from "@/features/stats/constants";
import type { FeatureUsageStat } from "@/lib/analytics";
import { formatNumber } from "@/lib/currency";
import { useT } from "@/lib/i18n/I18nProvider";

export function FeatureUsageChart({
  features,
  loading
}: {
  features: FeatureUsageStat[];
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

  if (features.length === 0) {
    return (
      <p className="chart-card-empty">{t("stats.charts.noFeatureData")}</p>
    );
  }

  const maxCount = Math.max(...features.map((feature) => feature.count), 1);

  return (
    <div className="feature-usage-list">
      {features.map((feature) => (
        <div
          className="feature-usage-row"
          key={feature.event}
          data-tooltip={t("stats.charts.featureTooltip", {
            uses: formatNumber(feature.count, language),
            users: formatNumber(feature.users, language)
          })}
        >
          <span className="feature-usage-label">{feature.label}</span>
          <div className="feature-usage-row-bottom">
            <div className="feature-usage-bar-track">
              <div
                className="feature-usage-bar-fill"
                style={{
                  width: `${Math.max((feature.count / maxCount) * 100, 4)}%`,
                  backgroundColor: CHART_COLOR
                }}
              />
            </div>
            <span className="feature-usage-count">
              {formatNumber(feature.count, language)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
