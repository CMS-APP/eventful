"use client";

import { faArrowLeft, faBullseye } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";

import { useEffect, useMemo, useState } from "react";

import { Loading } from "@/components/Loading";
import { UnauthorizedAccess } from "@/features/stats/components/UnauthorizedAccess";
import { GOALS_ACCESS_EMAIL } from "@/features/stats/constants";
import { useAdminGuard } from "@/features/stats/hooks/useAdminGuard";
import {
  type GoalHorizon,
  projectGoal
} from "@/features/stats/utils/goalProjection";
import { formatCurrency } from "@/lib/currency";
import { formatMediumUtcDate, localeFor } from "@/lib/dates";
import { useT } from "@/lib/i18n/I18nProvider";
import {
  type RevenueCatDailyStat,
  getRevenueCatStats
} from "@/lib/subscriptions";

import "./goals.css";

const MRR_TARGET = 4000;
const GOAL_HISTORY_DAYS = 1000;

const HORIZONS: GoalHorizon[] = [
  { id: "allTime", days: null },
  { id: "months12", days: 365 },
  { id: "months6", days: 180 },
  { id: "months3", days: 90 },
  { id: "month1", days: 30 }
];

export default function GoalsPage() {
  const { user, loading, isAdmin, checkingAdmin } = useAdminGuard();
  const { t, language } = useT();
  const currency = (value: number) => formatCurrency(value, language);
  const [history, setHistory] = useState<RevenueCatDailyStat[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const hasAccess = isAdmin && user?.email === GOALS_ACCESS_EMAIL;

  useEffect(() => {
    if (!hasAccess) return;
    async function fetchHistory() {
      try {
        const idToken = await user!.getIdToken();
        const { history: fetchedHistory } = await getRevenueCatStats(
          idToken,
          GOAL_HISTORY_DAYS
        );
        setHistory(fetchedHistory);
      } catch (error) {
        console.error("Error fetching goal history:", error);
      } finally {
        setLoadingHistory(false);
      }
    }
    fetchHistory();
  }, [hasAccess, user]);

  const mrrHistory = useMemo(
    () => history.map((point) => ({ date: point.date, value: point.mrr })),
    [history]
  );

  const projections = useMemo(
    () =>
      HORIZONS.map((horizon) => ({
        horizon,
        projection: projectGoal(mrrHistory, horizon, MRR_TARGET)
      })),
    [mrrHistory]
  );

  const currentMrr = mrrHistory.length
    ? mrrHistory[mrrHistory.length - 1].value
    : null;

  if (loading || checkingAdmin) {
    return <Loading />;
  }

  if (!hasAccess) {
    return (
      <UnauthorizedAccess
        title={t("stats.common.adminRequiredTitle")}
        message={t("stats.common.adminRequiredMessage")}
      />
    );
  }

  return (
    <main className="flex flex-1 flex-col p-4 md:p-10">
      <div className="goals-container">
        <div className="goals-header">
          <Link href="/stats" className="goals-back-link">
            <FontAwesomeIcon icon={faArrowLeft} />
            <span>{t("stats.common.backToAdmin")}</span>
          </Link>
          <h1>
            <FontAwesomeIcon icon={faBullseye} />
            {t("stats.goals.title")}
          </h1>
          <p className="goals-subtitle">
            {t("stats.goals.subtitle", { target: currency(MRR_TARGET) })}
          </p>
        </div>

        {loadingHistory && (
          <div className="goals-loading" role="status" aria-live="polite">
            <span className="goals-spinner" aria-hidden />
            <span>{t("stats.goals.crunching")}</span>
          </div>
        )}

        {!loadingHistory && (
          <>
            <section className="goals-summary-card">
              <div className="goals-summary-item">
                <span className="goals-summary-label">
                  {t("stats.goals.currentMrr")}
                </span>
                <span className="goals-summary-value">
                  {currentMrr !== null ? currency(currentMrr) : "—"}
                </span>
              </div>
              <div className="goals-summary-item">
                <span className="goals-summary-label">
                  {t("stats.goals.target")}
                </span>
                <span className="goals-summary-value">
                  {currency(MRR_TARGET)}
                </span>
              </div>
              <div className="goals-summary-item">
                <span className="goals-summary-label">
                  {t("stats.goals.remaining")}
                </span>
                <span className="goals-summary-value">
                  {currentMrr !== null
                    ? currency(Math.max(0, MRR_TARGET - currentMrr))
                    : "—"}
                </span>
              </div>
            </section>

            <section className="goals-card">
              {mrrHistory.length < 2 ? (
                <p className="goals-empty">
                  {t("stats.goals.notEnoughHistory")}
                </p>
              ) : (
                <div className="goals-table-wrapper">
                  <table className="goals-table">
                    <thead>
                      <tr>
                        <th>{t("stats.goals.horizon")}</th>
                        <th>{t("stats.goals.growthPerMonth")}</th>
                        <th>{t("stats.goals.timeRemaining")}</th>
                        <th>{t("stats.goals.projectedDate")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {projections.map(({ horizon, projection }) => (
                        <tr key={horizon.id}>
                          <td className="goals-table-horizon">
                            {t(`stats.horizons.${horizon.id}`)}
                          </td>
                          {projection ? (
                            <>
                              <td
                                className={
                                  projection.monthlyGrowth > 0
                                    ? "goals-table-positive"
                                    : "goals-table-negative"
                                }
                              >
                                {projection.monthlyGrowth >= 0 ? "+" : ""}
                                {currency(projection.monthlyGrowth)}
                              </td>
                              <td>
                                {projection.monthsRemaining === null
                                  ? t("stats.goals.notOnTrack")
                                  : projection.monthsRemaining === 0
                                    ? t("stats.goals.targetReached")
                                    : t("stats.goals.months", {
                                        value:
                                          projection.monthsRemaining.toLocaleString(
                                            localeFor(language),
                                            { maximumFractionDigits: 1 }
                                          )
                                      })}
                              </td>
                              <td>
                                {projection.projectedDate
                                  ? formatMediumUtcDate(
                                      projection.projectedDate,
                                      language
                                    )
                                  : "—"}
                              </td>
                            </>
                          ) : (
                            <td colSpan={3} className="goals-table-empty">
                              {t("stats.goals.notEnoughData")}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
