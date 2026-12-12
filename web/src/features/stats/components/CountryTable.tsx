"use client";

import { regionName } from "@/features/stats/utils/userStats";
import { formatNumber, formatPercent } from "@/lib/currency";
import { useT } from "@/lib/i18n/I18nProvider";
import type { CountryStat } from "@/lib/retention";

export function CountryTable({ countries }: { countries: CountryStat[] }) {
  const { t, language } = useT();

  return (
    <div className="cohort-table-wrapper">
      <table className="country-table">
        <thead>
          <tr>
            <th>{t("stats.tables.country")}</th>
            <th>{t("stats.tables.last30Days")}</th>
            <th>{t("stats.tables.change")}</th>
            <th>{t("stats.tables.allUsers")}</th>
            <th>{t("stats.tables.everHosted")}</th>
          </tr>
        </thead>
        <tbody>
          {countries.map((country) => {
            const { current, previous } = country.signups;
            const change = previous
              ? ((current - previous) / previous) * 100
              : null;
            return (
              <tr key={country.region}>
                <td className="country-table-name">
                  {regionName(country.region, language)}
                </td>
                <td>{formatNumber(current, language)}</td>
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
                  {formatNumber(country.users, language)}
                </td>
                <td>
                  {country.hostRate === null
                    ? "—"
                    : formatPercent(country.hostRate * 100, language, 0)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
