"use client";

import { CHART_COLOR } from "@/features/stats/constants";
import type { ScreenViewStat } from "@/lib/analytics";
import { formatNumber } from "@/lib/currency";
import { useT } from "@/lib/i18n/I18nProvider";

export function ScreenViewsChart({
  screens,
  loading
}: {
  screens: ScreenViewStat[];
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

  if (screens.length === 0) {
    return <p className="chart-card-empty">{t("stats.charts.noScreenData")}</p>;
  }

  const maxViews = Math.max(...screens.map((screen) => screen.views), 1);

  return (
    <div
      className="screen-views-list"
      style={{
        gridTemplateRows: `repeat(${Math.ceil(screens.length / 2)}, auto)`
      }}
    >
      {screens.map((screen, index) => (
        <div
          className="feature-usage-row"
          key={screen.screen}
          data-tooltip={t("stats.charts.screenTooltip", {
            views: formatNumber(screen.views, language),
            users: formatNumber(screen.users, language)
          })}
        >
          <span className="feature-usage-label">
            {index + 1}. {screen.label}
          </span>
          <div className="feature-usage-row-bottom">
            <div className="feature-usage-bar-track">
              <div
                className="feature-usage-bar-fill"
                style={{
                  width: `${Math.max((screen.views / maxViews) * 100, 4)}%`,
                  backgroundColor: CHART_COLOR
                }}
              />
            </div>
            <span className="feature-usage-count">
              {formatNumber(screen.views, language)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
