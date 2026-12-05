"use client";

import {
  faBullseye,
  faChartLine,
  faCoins,
  faCommentDots,
  faFilter,
  faListOl,
  faUsers
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";

import { useEffect, useMemo, useState } from "react";

import { Loading } from "@/components/Loading";
import { FeatureUsageChart } from "@/features/stats/components/FeatureUsageChart";
import { FunnelChart } from "@/features/stats/components/FunnelChart";
import { TrendChart } from "@/features/stats/components/TrendChart";
import { UnauthorizedAccess } from "@/features/stats/components/UnauthorizedAccess";
import { CHART_COLOR, GOALS_ACCESS_EMAIL } from "@/features/stats/constants";
import { useAdminGuard } from "@/features/stats/hooks/useAdminGuard";
import {
  type ActiveUserStatsPoint,
  type TotalUserStatsPoint,
  getActiveUserStatsHistory,
  getTotalUser,
  getTotalUserStatsHistory
} from "@/features/stats/services/database";
import {
  GAIN_INTERVALS,
  GAIN_RANGES,
  type GainInterval,
  type GainRange,
  isIntervalAvailable,
  periodGain,
  withProjection
} from "@/features/stats/utils/periodGain";
import {
  type FeatureUsageDomain,
  type FunnelStep,
  getFeatureUsageStats,
  getFunnelStats,
  getRealtimeActiveUsers
} from "@/lib/analytics";
import { formatCurrency, formatNumber } from "@/lib/currency";
import { formatMediumUtcDate } from "@/lib/dates";
import { useT } from "@/lib/i18n/I18nProvider";
import {
  type RevenueCatDailyStat,
  getRevenueCatStats
} from "@/lib/subscriptions";

import "./page.css";

const ROLLING_MONTH_WINDOW_DAYS = 30;
const ROLLING_MONTH_CHART_SPAN_DAYS = 90;

const ACTIVE_USER_METRICS = [
  { key: "dau", labelKey: "stats.overview.dau" },
  { key: "mau", labelKey: "stats.overview.mau" }
] as const;

export default function Stats() {
  const { user, loading, isAdmin, checkingAdmin } = useAdminGuard();
  const { t, language } = useT();
  const currency = (value: number) => formatCurrency(value, language);
  const number = (value: number) => formatNumber(value, language);
  const [totalUser, setTotalUser] = useState(0);
  const [activeUserHistory, setActiveUserHistory] = useState<
    ActiveUserStatsPoint[]
  >([]);
  const [totalUserHistory, setTotalUserHistory] = useState<
    TotalUserStatsPoint[]
  >([]);
  const [subscriptionHistory, setSubscriptionHistory] = useState<
    RevenueCatDailyStat[]
  >([]);
  const [activeSubscriptions, setActiveSubscriptions] = useState<number | null>(
    null
  );
  const [funnelSteps, setFunnelSteps] = useState<FunnelStep[]>([]);
  const [paywallFunnelSteps, setPaywallFunnelSteps] = useState<FunnelStep[]>(
    []
  );
  const [featureUsage, setFeatureUsage] = useState<FeatureUsageDomain[]>([]);
  const [realtimeUsers, setRealtimeUsers] = useState<number | null>(null);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingSubscriptions, setLoadingSubscriptions] = useState(true);
  const [loadingFunnel, setLoadingFunnel] = useState(true);
  const [loadingPaywallFunnel, setLoadingPaywallFunnel] = useState(true);
  const [loadingFeatureUsage, setLoadingFeatureUsage] = useState(true);

  const [gainRange, setGainRange] = useState<GainRange>(GAIN_RANGES[3]);
  const [gainInterval, setGainInterval] = useState<GainInterval>("month");

  const userGainHistory = useMemo(() => {
    const totals = totalUserHistory.map((point) => ({
      date: point.date,
      total: point.totalUsers
    }));
    if (totalUser > 0) {
      totals.push({
        date: new Date().toISOString().slice(0, 10),
        total: totalUser
      });
    }
    return withProjection(
      periodGain(totals, gainRange, gainInterval),
      gainInterval,
      new Date()
    );
  }, [totalUserHistory, totalUser, gainRange, gainInterval]);

  function handleGainRangeChange(id: string) {
    const range = GAIN_RANGES.find((r) => r.id === id)!;
    setGainRange(range);
    if (!isIntervalAvailable(range, gainInterval)) {
      const fallback = [...GAIN_INTERVALS]
        .reverse()
        .find((i) => isIntervalAvailable(range, i.value))!;
      setGainInterval(fallback.value);
    }
  }

  const newUserHistory = useMemo(() => {
    const diffs = totalUserHistory.slice(1).map((point, index) => ({
      date: point.date,
      newUsers: point.totalUsers - totalUserHistory[index].totalUsers
    }));
    return diffs.slice(-30);
  }, [totalUserHistory]);

  const newUserRollingMonthlyHistory = useMemo(() => {
    const result: { date: string; newUsersRollingMonth: number }[] = [];
    for (let i = ROLLING_MONTH_WINDOW_DAYS; i < totalUserHistory.length; i++) {
      result.push({
        date: totalUserHistory[i].date,
        newUsersRollingMonth:
          totalUserHistory[i].totalUsers -
          totalUserHistory[i - ROLLING_MONTH_WINDOW_DAYS].totalUsers
      });
    }
    return result.slice(-ROLLING_MONTH_CHART_SPAN_DAYS);
  }, [totalUserHistory]);

  const growthLastUpdated = useMemo(() => {
    const dates = [
      totalUserHistory.at(-1)?.date,
      activeUserHistory.at(-1)?.date
    ].filter((date): date is string => Boolean(date));
    if (dates.length === 0) return null;
    return dates.sort().at(-1) ?? null;
  }, [totalUserHistory, activeUserHistory]);

  const sortedFeatureUsage = useMemo(() => {
    return [...featureUsage].sort(
      (a, b) => b.features.length - a.features.length
    );
  }, [featureUsage]);

  useEffect(() => {
    if (!isAdmin || checkingAdmin || !user) {
      return;
    }

    async function getUserStats() {
      try {
        const [userCount, activeUserStats, totalUserStats] = await Promise.all([
          getTotalUser(),
          getActiveUserStatsHistory(),
          getTotalUserStatsHistory()
        ]);
        setTotalUser(userCount);
        setActiveUserHistory(activeUserStats);
        setTotalUserHistory(totalUserStats);
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoadingUsers(false);
      }
    }

    async function getSubscriptionStats() {
      try {
        const idToken = await user!.getIdToken();
        const { history, activeSubscriptions } = await getRevenueCatStats(
          idToken,
          30
        );
        setSubscriptionHistory(history);
        setActiveSubscriptions(activeSubscriptions);
      } catch (error) {
        console.error("Error fetching subscription stats:", error);
      } finally {
        setLoadingSubscriptions(false);
      }
    }

    async function getFunnelData() {
      try {
        const idToken = await user!.getIdToken();
        const steps = await getFunnelStats(idToken, 30, "onboarding");
        setFunnelSteps(steps);
      } catch (error) {
        console.error("Error fetching funnel stats:", error);
      } finally {
        setLoadingFunnel(false);
      }
    }

    async function getPaywallFunnelData() {
      try {
        const idToken = await user!.getIdToken();
        const steps = await getFunnelStats(idToken, 30, "paywall");
        setPaywallFunnelSteps(steps);
      } catch (error) {
        console.error("Error fetching paywall funnel stats:", error);
      } finally {
        setLoadingPaywallFunnel(false);
      }
    }

    async function getRealtimeUsers() {
      try {
        const idToken = await user!.getIdToken();
        const activeUsers = await getRealtimeActiveUsers(idToken);
        setRealtimeUsers(activeUsers);
      } catch (error) {
        console.error("Error fetching realtime users:", error);
      }
    }

    async function getFeatureUsageData() {
      try {
        const idToken = await user!.getIdToken();
        const features = await getFeatureUsageStats(idToken, 30);
        setFeatureUsage(features);
      } catch (error) {
        console.error("Error fetching feature usage stats:", error);
      } finally {
        setLoadingFeatureUsage(false);
      }
    }

    getUserStats();
    getSubscriptionStats();
    getFunnelData();
    getPaywallFunnelData();
    getRealtimeUsers();
    getFeatureUsageData();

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

        <div className="stats-grid">
          <Link
            href="/stats/feedback"
            className="stat-card stat-card-feedback stat-card-link"
          >
            <div className="stat-icon-wrapper">
              <FontAwesomeIcon icon={faCommentDots} className="stat-icon" />
            </div>
            <div className="stat-content">
              <h2 className="stat-label">{t("stats.overview.appFeedback")}</h2>
              <p className="stat-value stat-value-link">
                {t("stats.overview.viewAll")}
              </p>
            </div>
          </Link>

          <Link
            href="/stats/users"
            className="stat-card stat-card-users stat-card-link"
          >
            <div className="stat-icon-wrapper">
              <FontAwesomeIcon icon={faUsers} className="stat-icon" />
            </div>
            <div className="stat-content">
              <h2 className="stat-label">{t("stats.overview.totalUsers")}</h2>
              <p className="stat-value">{number(totalUser)}</p>
              {realtimeUsers !== null && (
                <p
                  className={`stat-realtime${realtimeUsers > 0 ? " stat-realtime-active" : ""}`}
                >
                  <span className="stat-realtime-dot" aria-hidden />
                  {t("stats.overview.onlineNow", {
                    number: number(realtimeUsers)
                  })}
                </p>
              )}
            </div>
          </Link>
        </div>

        <div className="charts-section">
          <div className="charts-section-header">
            <h2 className="charts-section-title">
              {t("stats.overview.revenue")}
            </h2>
            {user?.email === GOALS_ACCESS_EMAIL && (
              <Link href="/stats/goals" className="charts-section-goals-link">
                <FontAwesomeIcon icon={faBullseye} />
                {t("stats.overview.goals")}
              </Link>
            )}
          </div>
          <div className="charts-grid">
            <section className="chart-card">
              <h2 className="chart-card-title">
                <FontAwesomeIcon icon={faCoins} />
                {t("stats.overview.mrr")}
              </h2>
              {!loadingSubscriptions && activeSubscriptions !== null && (
                <p className="chart-card-active-subs">
                  <FontAwesomeIcon icon={faUsers} />
                  {t("stats.overview.activeSubscriptions", {
                    count: activeSubscriptions,
                    number: number(activeSubscriptions)
                  })}
                </p>
              )}
              <TrendChart
                history={subscriptionHistory}
                metric="mrr"
                color={CHART_COLOR}
                formatValue={currency}
                emptyMessage={t("stats.overview.noSubscriptionData")}
                loading={loadingSubscriptions}
                secondaryMetric="activeSubs"
                secondaryLabel={t("stats.overview.subscribers")}
                formatSecondaryValue={number}
              />
            </section>

            <section className="chart-card">
              <h2 className="chart-card-title">
                <FontAwesomeIcon icon={faCoins} />
                {t("stats.overview.proceedsPerDay")}
              </h2>
              <TrendChart
                history={subscriptionHistory}
                metric="proceeds"
                color={CHART_COLOR}
                formatValue={currency}
                emptyMessage={t("stats.overview.noSubscriptionData")}
                loading={loadingSubscriptions}
              />
            </section>
          </div>
        </div>

        <div className="charts-section">
          <h2 className="charts-section-title">{t("stats.overview.growth")}</h2>
          <p className="charts-section-subtitle">
            {t("stats.overview.updatesDaily")}
            {growthLastUpdated
              ? ` · ${t("stats.overview.dataLastUpdated", {
                  date: formatMediumUtcDate(growthLastUpdated, language)
                })}`
              : ""}
          </p>
          <section className="chart-card chart-card-full">
            <div className="chart-card-header">
              <h2 className="chart-card-title">
                <FontAwesomeIcon icon={faUsers} />
                {t("stats.overview.usersGained")}
              </h2>
              <div className="chart-card-controls">
                <select
                  className="chart-card-select"
                  aria-label={t("stats.overview.timeFrame")}
                  value={gainRange.id}
                  onChange={(e) => handleGainRangeChange(e.target.value)}
                >
                  {GAIN_RANGES.map((range) => (
                    <option key={range.id} value={range.id}>
                      {t(`stats.ranges.${range.id}`)}
                    </option>
                  ))}
                </select>
                <select
                  className="chart-card-select"
                  aria-label={t("stats.overview.interval")}
                  value={gainInterval}
                  onChange={(e) =>
                    setGainInterval(e.target.value as GainInterval)
                  }
                >
                  {GAIN_INTERVALS.map((interval) => (
                    <option
                      key={interval.value}
                      value={interval.value}
                      disabled={!isIntervalAvailable(gainRange, interval.value)}
                    >
                      {t(`stats.intervals.${interval.value}`)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <TrendChart
              history={userGainHistory}
              metric="gained"
              color={CHART_COLOR}
              startAtZero
              projectedMetric="projected"
              formatValue={number}
              emptyMessage={t("stats.overview.notEnoughGain")}
              loading={loadingUsers}
            />
          </section>
          <div className="charts-grid">
            <section className="chart-card">
              <h2 className="chart-card-title">
                <FontAwesomeIcon icon={faUsers} />
                {t("stats.overview.newUsersPerDay")}
              </h2>
              <TrendChart
                history={newUserHistory}
                metric="newUsers"
                color={CHART_COLOR}
                formatValue={number}
                emptyMessage={t("stats.overview.newUsersEmpty")}
                loading={loadingUsers}
              />
            </section>

            <section className="chart-card">
              <h2 className="chart-card-title">
                <FontAwesomeIcon icon={faUsers} />
                {t("stats.overview.newUsersRolling")}
              </h2>
              <TrendChart
                history={newUserRollingMonthlyHistory}
                metric="newUsersRollingMonth"
                color={CHART_COLOR}
                formatValue={number}
                emptyMessage={t("stats.overview.rollingEmpty")}
                loading={loadingUsers}
              />
            </section>

            {ACTIVE_USER_METRICS.map(({ key, labelKey }) => (
              <section className="chart-card" key={key}>
                <h2 className="chart-card-title">
                  <FontAwesomeIcon icon={faChartLine} />
                  {t(labelKey)}
                </h2>
                <TrendChart
                  history={activeUserHistory}
                  metric={key}
                  color={CHART_COLOR}
                  formatValue={number}
                  emptyMessage={t("stats.overview.activityEmpty")}
                  loading={loadingUsers}
                />
              </section>
            ))}
          </div>
        </div>

        <div className="charts-section">
          <h2 className="charts-section-title">
            {t("stats.overview.acquisitionFunnel")}
          </h2>
          <section className="chart-card chart-card-full">
            <h2 className="chart-card-title">
              <FontAwesomeIcon icon={faFilter} />
              {t("stats.overview.acquisitionSteps")}
            </h2>
            <FunnelChart steps={funnelSteps} loading={loadingFunnel} />
          </section>
        </div>

        <div className="charts-section">
          <h2 className="charts-section-title">
            {t("stats.overview.paywallFunnel")}
          </h2>
          <section className="chart-card chart-card-full">
            <h2 className="chart-card-title">
              <FontAwesomeIcon icon={faFilter} />
              {t("stats.overview.paywallSteps")}
            </h2>
            <FunnelChart
              steps={paywallFunnelSteps}
              loading={loadingPaywallFunnel}
            />
          </section>
        </div>

        <div className="charts-section">
          <h2 className="charts-section-title">
            {t("stats.overview.featureUsage")}
          </h2>
          <p className="charts-section-subtitle">
            {t("stats.overview.featureUsageSubtitle")}
          </p>
          <div className="charts-grid">
            {loadingFeatureUsage ? (
              <section className="chart-card chart-card-full">
                <h2 className="chart-card-title">
                  <FontAwesomeIcon icon={faListOl} />
                  {t("stats.overview.topFeatures")}
                </h2>
                <FeatureUsageChart features={[]} loading />
              </section>
            ) : (
              sortedFeatureUsage.map((domain) => (
                <section className="chart-card" key={domain.id}>
                  <h2 className="chart-card-title">
                    <FontAwesomeIcon icon={faListOl} />
                    {domain.label}
                  </h2>
                  <FeatureUsageChart
                    features={domain.features}
                    loading={false}
                  />
                </section>
              ))
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
