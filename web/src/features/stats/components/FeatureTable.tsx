"use client";

import { Fragment } from "react";

import type { FeatureUsageDomain } from "@/lib/analytics";
import { formatNumber, formatPercent } from "@/lib/currency";
import { useT } from "@/lib/i18n/I18nProvider";

export function FeatureTable({ domains }: { domains: FeatureUsageDomain[] }) {
  const { t, language } = useT();
  const number = (value?: number) =>
    value === undefined ? "—" : formatNumber(value, language);

  return (
    <div className="cohort-table-wrapper">
      <table className="country-table feature-table">
        <thead>
          <tr>
            <th>{t("stats.tables.feature")}</th>
            <th>{t("stats.tables.last30Days")}</th>
            <th>{t("stats.tables.change")}</th>
            <th>{t("stats.tables.users30Days")}</th>
            <th>{t("stats.tables.allTime")}</th>
          </tr>
        </thead>
        <tbody>
          {domains.map((domain) => (
            <Fragment key={domain.id}>
              <tr className="feature-table-domain">
                <td colSpan={5}>{domain.label}</td>
              </tr>
              {domain.features.map((feature) => {
                const change = feature.previousCount
                  ? ((feature.count - feature.previousCount) /
                      feature.previousCount) *
                    100
                  : null;
                return (
                  <tr key={feature.event}>
                    <td className="country-table-name">{feature.label}</td>
                    <td>{number(feature.count)}</td>
                    <td
                      className={
                        change === null
                          ? "country-table-muted"
                          : change >= 0
                            ? "is-up"
                            : "is-down"
                      }
                    >
                      {change === null
                        ? "—"
                        : `${change >= 0 ? "▲" : "▼"} ${formatPercent(Math.abs(change), language, 0)}`}
                    </td>
                    <td className="country-table-muted">
                      {number(feature.users)}
                    </td>
                    <td className="country-table-muted">
                      {number(feature.allTimeCount)}
                    </td>
                  </tr>
                );
              })}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
