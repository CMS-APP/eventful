"use client";

import type { CSSProperties } from "react";

import { formatNumber, formatPercent } from "@/lib/currency";
import { useT } from "@/lib/i18n/I18nProvider";
import type { RetentionCohort } from "@/lib/retention";

const MIN_CELL_INTENSITY = 0.08;

function monthLabel(month: string, locale: string) {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString(locale, {
    month: "short",
    year: "numeric",
    timeZone: "UTC"
  });
}

export function CohortTable({
  cohorts,
  currentMonth
}: {
  cohorts: RetentionCohort[];
  currentMonth: string;
}) {
  const { t, language } = useT();
  const offsets = cohorts[0]?.retention.length ?? 0;
  const columnMax = Array.from({ length: offsets }, (_, offset) =>
    Math.max(...cohorts.map((cohort) => cohort.retention[offset] ?? 0), 0)
  );

  function isPartial(month: string, offset: number) {
    const [year, monthNumber] = month.split("-").map(Number);
    const [currentYear, currentMonthNumber] = currentMonth
      .split("-")
      .map(Number);
    return (
      year * 12 + monthNumber + offset === currentYear * 12 + currentMonthNumber
    );
  }

  return (
    <div className="cohort-table-wrapper">
      <table className="cohort-table">
        <thead>
          <tr>
            <th>{t("stats.tables.signupMonth")}</th>
            <th>{t("stats.tables.signups")}</th>
            {Array.from({ length: offsets }, (_, offset) => (
              <th key={offset}>M{offset}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...cohorts].reverse().map((cohort) => (
            <tr key={cohort.month}>
              <td className="cohort-table-month">
                {monthLabel(cohort.month, language)}
              </td>
              <td className="cohort-table-signups">
                {formatNumber(cohort.signups, language)}
              </td>
              {cohort.retention.map((rate, offset) => {
                if (rate === null) {
                  return (
                    <td key={offset} className="cohort-table-empty">
                      —
                    </td>
                  );
                }
                const intensity = columnMax[offset]
                  ? MIN_CELL_INTENSITY +
                    (1 - MIN_CELL_INTENSITY) * (rate / columnMax[offset])
                  : MIN_CELL_INTENSITY;
                return (
                  <td
                    key={offset}
                    className={`cohort-table-cell${isPartial(cohort.month, offset) ? " is-partial" : ""}`}
                    style={{ "--intensity": intensity } as CSSProperties}
                  >
                    {formatPercent(rate * 100, language)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
