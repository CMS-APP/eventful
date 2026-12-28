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
    return <UnauthorizedAccess />;
  }

  return (
    <main className="flex flex-1 flex-col p-4 md:p-10">
      <div className="stats-container">
        <div className="stats-header">
          <h1>App Statistics</h1>
          <p className="stats-subtitle">
            Retention, growth, money and features
          </p>
        </div>

        <div className="charts-section">
          <div className="charts-grid">
            <section className="chart-card">
              <h2 className="chart-card-title">
                <FontAwesomeIcon icon={faCoins} />
                MRR · last 90 days
              </h2>
              <TrendChart
                history={revenueHistory}
                metric="mrr"
                color={CHART_COLOR}
                formatValue={formatCurrency}
                emptyMessage="No subscription data yet from RevenueCat for this range."
                loading={loadingRevenue}
              />
            </section>
            <section className="chart-card">
              <h2 className="chart-card-title">
                <FontAwesomeIcon icon={faUserPlus} />
                New users per day · last 90 days
              </h2>
              <TrendChart
                history={dailyUsers}
                metric="newUsers"
                color={CHART_COLOR}
                formatValue={formatNumber}
                emptyMessage="No daily user data yet from Firebase Analytics."
                loading={loadingDailyUsers}
              />
            </section>
            <section className="chart-card">
              <h2 className="chart-card-title">
                <FontAwesomeIcon icon={faUsers} />
                Daily active users · last 90 days
              </h2>
              {realtimeUsers !== null && (
                <p
                  className={`chart-card-realtime${realtimeUsers > 0 ? " is-active" : ""}`}
                >
                  <span className="chart-card-realtime-dot" aria-hidden />
                  {formatNumber(realtimeUsers)} online in the last 30 mins
                </p>
              )}
              <TrendChart
                history={dailyUsers}
                metric="activeUsers"
                color={CHART_COLOR}
                formatValue={formatNumber}
                emptyMessage="No daily user data yet from Firebase Analytics."
                loading={loadingDailyUsers}
              />
            </section>
            <section className="chart-card">
              <h2 className="chart-card-title">
                <FontAwesomeIcon icon={faChartLine} />
                Retention
              </h2>
              <RetentionChart
                cohorts={retention?.cohorts ?? []}
                emptyMessage="No retention stats saved yet."
                loading={loadingRetention}
              />
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
