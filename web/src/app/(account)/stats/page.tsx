"use client";

import {
  faChartLine,
  faCoins,
  faUserPlus,
  faUsers
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { useEffect, useState } from "react";

import { Loading } from "@/components/Loading";
import { RetentionChart } from "@/features/stats/components/RetentionChart";
import { TrendChart } from "@/features/stats/components/TrendChart";
import { UnauthorizedAccess } from "@/features/stats/components/UnauthorizedAccess";
import { CHART_COLOR } from "@/features/stats/constants";
import { useAdminGuard } from "@/features/stats/hooks/useAdminGuard";
import {
  type DailyUserStat,
  getDailyUserStats,
  getRealtimeActiveUsers
} from "@/lib/analytics";
import { formatCurrency, formatNumber } from "@/lib/currency";
import { useT } from "@/lib/i18n/I18nProvider";
import { type RetentionStats, getRetentionStats } from "@/lib/retention";
import {
  type RevenueCatDailyStat,
  getRevenueCatStats
} from "@/lib/subscriptions";

import "./page.css";

const REVENUE_HISTORY_DAYS = 90;
const DAILY_USER_HISTORY_DAYS = 90;

export default function Stats() {
  const { user, loading, isAdmin, checkingAdmin } = useAdminGuard();
  const { t, language } = useT();
  const [revenueHistory, setRevenueHistory] = useState<RevenueCatDailyStat[]>(
    []
  );
  const [loadingRevenue, setLoadingRevenue] = useState(true);
  const [retention, setRetention] = useState<RetentionStats | null>(null);
  const [loadingRetention, setLoadingRetention] = useState(true);
  const [dailyUsers, setDailyUsers] = useState<DailyUserStat[]>([]);
  const [loadingDailyUsers, setLoadingDailyUsers] = useState(true);
  const [realtimeUsers, setRealtimeUsers] = useState<number | null>(null);

  useEffect(() => {
    if (checkingAdmin || !isAdmin || !user) return;

    async function getRevenue() {
      try {
        const idToken = await user!.getIdToken();
        const stats = await getRevenueCatStats(idToken, REVENUE_HISTORY_DAYS);
        setRevenueHistory(stats.history);
      } catch (error) {
        console.error("Error fetching revenue stats:", error);
      } finally {
        setLoadingRevenue(false);
      }
    }

    async function getRetention() {
      try {
        const idToken = await user!.getIdToken();
        setRetention(await getRetentionStats(idToken));
      } catch (error) {
        console.error("Error fetching retention stats:", error);
      } finally {
        setLoadingRetention(false);
      }
    }

    async function getDailyUsers() {
      try {
        const idToken = await user!.getIdToken();
        setDailyUsers(
          await getDailyUserStats(idToken, DAILY_USER_HISTORY_DAYS)
        );
      } catch (error) {
        console.error("Error fetching daily user stats:", error);
      } finally {
        setLoadingDailyUsers(false);
      }
    }

    async function getRealtimeUsers() {
      try {
        const idToken = await user!.getIdToken();
        setRealtimeUsers(await getRealtimeActiveUsers(idToken));
      } catch (error) {
        console.error("Error fetching realtime users:", error);
      }
    }

    getRevenue();
    getRetention();
    getDailyUsers();
    getRealtimeUsers();

    const realtimeInterval = setInterval(getRealtimeUsers, 60_000);
    return () => clearInterval(realtimeInterval);
  }, [isAdmin, checkingAdmin, user]);

  if (loading || checkingAdmin) {
    return <Loading />;
  }

  if (!isAdmin) {
    return (
      <UnauthorizedAccess
        title={t("stats.common.adminRequiredTitle")}
        message={t("stats.common.adminRequiredMessage")}
      />
    );
  }

  return (
    <main className="flex flex-1 flex-col p-4 md:p-10">
      <div className="stats-container">
        <div className="stats-header">
          <h1>{t("stats.overview.title")}</h1>
          <p className="stats-subtitle">{t("stats.overview.subtitle")}</p>
        </div>

        <div className="charts-section">
          <div className="charts-grid">
            <section className="chart-card">
              <h2 className="chart-card-title">
                <FontAwesomeIcon icon={faCoins} />
                {t("stats.overview.mrrTrend")}
              </h2>
              <TrendChart
                history={revenueHistory}
                metric="mrr"
                color={CHART_COLOR}
                formatValue={(value) => formatCurrency(value, language)}
                emptyMessage={t("stats.overview.noSubscriptionData")}
                loading={loadingRevenue}
              />
            </section>
            <section className="chart-card">
              <h2 className="chart-card-title">
                <FontAwesomeIcon icon={faUserPlus} />
                {t("stats.overview.newUsersPerDay")}
              </h2>
              <TrendChart
                history={dailyUsers}
                metric="newUsers"
                color={CHART_COLOR}
                formatValue={(value) => formatNumber(value, language)}
                emptyMessage={t("stats.overview.noDailyUserData")}
                loading={loadingDailyUsers}
              />
            </section>
            <section className="chart-card">
              <h2 className="chart-card-title">
                <FontAwesomeIcon icon={faUsers} />
                {t("stats.overview.dailyActiveUsers")}
              </h2>
              {realtimeUsers !== null && (
                <p
                  className={`chart-card-realtime${realtimeUsers > 0 ? " is-active" : ""}`}
                >
                  <span className="chart-card-realtime-dot" aria-hidden />
                  {t("stats.overview.onlineLast30Mins", {
                    value: formatNumber(realtimeUsers, language)
                  })}
                </p>
              )}
              <TrendChart
                history={dailyUsers}
                metric="activeUsers"
                color={CHART_COLOR}
                formatValue={(value) => formatNumber(value, language)}
                emptyMessage={t("stats.overview.noDailyUserData")}
                loading={loadingDailyUsers}
              />
            </section>
            <section className="chart-card">
              <h2 className="chart-card-title">
                <FontAwesomeIcon icon={faChartLine} />
                {t("stats.overview.retentionChart")}
              </h2>
              <RetentionChart
                cohorts={retention?.cohorts ?? []}
                emptyMessage={t("stats.overview.noRetentionData")}
                loading={loadingRetention}
              />
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
