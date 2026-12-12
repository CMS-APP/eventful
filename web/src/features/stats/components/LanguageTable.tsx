"use client";

import { formatNumber, formatPercent } from "@/lib/currency";
import { useT } from "@/lib/i18n/I18nProvider";
import type { RetentionStats } from "@/lib/retention";

function languageName(code: string, language: string) {
  try {
    return (
      new Intl.DisplayNames([language], { type: "language" }).of(code) ?? code
    );
  } catch {
    return code;
  }
}

export function LanguageTable({
  languages
}: {
  languages: NonNullable<RetentionStats["languages"]>;
}) {
  const { t, language } = useT();
  const percent = (rate: number | null) =>
    rate === null ? "—" : formatPercent(rate * 100, language, 0);

  return (
    <>
      <div className="cohort-table-wrapper">
        <table className="country-table">
          <thead>
            <tr>
              <th>{t("stats.tables.language")}</th>
              <th>{t("stats.tables.last30Days")}</th>
              <th>{t("stats.tables.allUsers")}</th>
              <th>{t("stats.tables.everHosted")}</th>
            </tr>
          </thead>
          <tbody>
            {languages.topUnsupported.map((stat) => (
              <tr key={stat.language}>
                <td className="country-table-name">
                  {languageName(stat.language, language)}
                </td>
                <td>{formatNumber(stat.signups.current, language)}</td>
                <td className="country-table-muted">
                  {formatNumber(stat.users, language)}
                </td>
                <td>{percent(stat.hostRate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
