"use client";

import {
  faChartLine,
  faCodeBranch,
  faCoins,
  faUserMinus,
  faUserPlus,
  faUsers,
  faWallet
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { useEffect, useState } from "react";

import { Loading } from "@/components/Loading";
import { useToast } from "@/contexts/ToastContext";
import { useUser } from "@/contexts/UserContext";
import { AppVersionsCard } from "@/features/admin/components/AppVersionsCard";
import { FeedbackList } from "@/features/admin/components/FeedbackList";
import {
  type Headline,
  HeadlineStats,
  percentChange
} from "@/features/admin/components/HeadlineStats";
import { MonthlyRateChart } from "@/features/admin/components/MonthlyRateChart";
import { RetentionChart } from "@/features/admin/components/RetentionChart";
import { TrendChart } from "@/features/admin/components/TrendChart";
import { UnauthorizedAccess } from "@/features/admin/components/UnauthorizedAccess";
import { UsersTab } from "@/features/admin/components/UsersTab";
import { CHART_COLOR } from "@/features/admin/constants";
import type { AdminUserResult } from "@/lib/adminUsers";
import {
  type DailyUserStat,
  getDailyUserStats,
  getRealtimeActiveUsers
} from "@/lib/analytics";
import { formatCurrency, formatNumber } from "@/lib/currency";
import { type RetentionStats, getRetentionStats } from "@/lib/retention";
import {
  type ChurnMonth,
  type ConversionMonth,
  type RevenueCatDailyStat,
  getRevenueCatStats
} from "@/lib/subscriptions";

import "./page.css";

const REVENUE_HISTORY_DAYS = 90;
const DAILY_USER_HISTORY_DAYS = 90;
const COMPARISON_DAYS = 30;
const ACTIVE_USER_WINDOW_DAYS = 7;
const TABS = [
  { key: "stats", label: "Stats" },
  { key: "users", label: "Users" },
  { key: "feedback", label: "Feedback" },
  { key: "tools", label: "Tools" }
] as const;

type Tab = (typeof TABS)[number]["key"];

function average(values: number[]) {
  return values.length
    ? values.reduce((sum, value) => sum + value, 0) / values.length
    : null;
}

export default function Admin() {
  const { user, loading, isAdmin } = useUser();
  const toast = useToast();
  const [revenueHistory, setRevenueHistory] = useState<RevenueCatDailyStat[]>(
    []
  );
  const [activeSubscriptions, setActiveSubscriptions] = useState<number | null>(
    null
  );
  const [churn, setChurn] = useState<ChurnMonth[]>([]);
  const [conversion, setConversion] = useState<ConversionMonth[]>([]);
  const [loadingRevenue, setLoadingRevenue] = useState(true);
  const [retention, setRetention] = useState<RetentionStats | null>(null);
  const [loadingRetention, setLoadingRetention] = useState(true);
  const [dailyUsers, setDailyUsers] = useState<DailyUserStat[]>([]);
  const [loadingDailyUsers, setLoadingDailyUsers] = useState(true);
  const [tab, setTab] = useState<Tab>("stats");
  const [focusUser, setFocusUser] = useState<AdminUserResult | null>(null);
  const [realtimeUsers, setRealtimeUsers] = useState<number | null>(null);
  const [loadingRealtime, setLoadingRealtime] = useState(true);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("tab");
    const match = TABS.find(({ key }) => key === requested);
    if (match) setTab(match.key);
  }, []);

  function openUser(target: AdminUserResult) {
    setFocusUser(target);
    selectTab("users");
  }

  function selectTab(next: Tab) {
    setTab(next);
    const url = new URL(window.location.href);
    if (next === "stats") {
      url.searchParams.delete("tab");
    } else {
      url.searchParams.set("tab", next);
    }
    window.history.replaceState(null, "", url);
  }

  useEffect(() => {
    if (loading || !isAdmin || !user) return;

    async function getRevenue() {
      try {
        const idToken = await user!.getIdToken();
        const stats = await getRevenueCatStats(idToken, REVENUE_HISTORY_DAYS);
        setRevenueHistory(stats.history);
        setActiveSubscriptions(stats.activeSubscriptions);
        setChurn(stats.churn);
        setConversion(stats.conversionToPaying);
      } catch (error) {
        console.error("Error fetching revenue stats:", error);
        toast.error("Couldn't load revenue stats from RevenueCat");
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
        toast.error("Couldn't load retention stats");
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
        toast.error("Couldn't load daily user stats");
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
      } finally {
        setLoadingRealtime(false);
      }
    }

    getRevenue();
    getRetention();
    getDailyUsers();
    getRealtimeUsers();

    const realtimeInterval = setInterval(getRealtimeUsers, 60_000);
    return () => clearInterval(realtimeInterval);
  }, [isAdmin, loading, user, toast]);

  const latestRevenue = revenueHistory.at(-1);
  const earlierRevenue = revenueHistory.at(-1 - COMPARISON_DAYS);
  const currentSubs = activeSubscriptions ?? latestRevenue?.activeSubs ?? null;
  const activeUsers = dailyUsers.slice(0, -1).map((day) => day.activeUsers);
  const recentActive = average(activeUsers.slice(-ACTIVE_USER_WINDOW_DAYS));
  const previousActive = average(
    activeUsers.slice(-ACTIVE_USER_WINDOW_DAYS * 2, -ACTIVE_USER_WINDOW_DAYS)
  );
  const signups = retention?.headline.signups;

  const headlines: Headline[] = [
    {
      label: "Online now",
      value: realtimeUsers !== null ? formatNumber(realtimeUsers) : null,
      loading: loadingRealtime,
      change: null,
      hint: "Active in the last 30 mins, updates every minute",
      live: realtimeUsers !== null && realtimeUsers > 0
    },
    {
      label: "MRR",
      value: latestRevenue ? formatCurrency(latestRevenue.mrr) : null,
      loading: loadingRevenue,
      change:
        latestRevenue && earlierRevenue
          ? percentChange(latestRevenue.mrr, earlierRevenue.mrr)
          : null,
      hint: `vs ${COMPARISON_DAYS} days ago`
    },
    {
      label: "Active subscriptions",
      value: currentSubs !== null ? formatNumber(currentSubs) : null,
      loading: loadingRevenue,
      change:
        currentSubs !== null && earlierRevenue
          ? percentChange(currentSubs, earlierRevenue.activeSubs)
          : null,
      hint: `vs ${COMPARISON_DAYS} days ago`
    },
    {
      label: "Total users",
      value: retention ? formatNumber(retention.totals.signups) : null,
      loading: loadingRetention,
      change: signups ? percentChange(signups.current, signups.previous) : null,
      hint: signups
        ? `${formatNumber(signups.current)} new in the last 30 days vs previous 30`
        : "All-time sign ups"
    },
    {
      label: "Avg daily active users",
      value:
        recentActive !== null ? formatNumber(Math.round(recentActive)) : null,
      loading: loadingDailyUsers,
      change:
        recentActive !== null && previousActive !== null
          ? percentChange(recentActive, previousActive)
          : null,
      hint: `Last ${ACTIVE_USER_WINDOW_DAYS} full days (excl. today) vs the ${ACTIVE_USER_WINDOW_DAYS} before`
    }
  ];

  if (loading) {
    return <Loading />;
  }

  if (!isAdmin) {
    return <UnauthorizedAccess />;
  }

  return (
    <main className="flex flex-1 flex-col p-4 md:p-10">
      <div className="stats-container">
        <h1 className="stats-title">Admin Dashboard</h1>

        <div className="admin-tabs">
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              className={`admin-tab${tab === key ? " is-active" : ""}`}
              onClick={() => {
                setFocusUser(null);
                selectTab(key);
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "stats" && (
          <>
            <HeadlineStats headlines={headlines} />

            <div className="charts-section">
              <h2 className="charts-section-title">Money</h2>
              <div className="charts-grid">
                <section className="chart-card">
                  <h3 className="chart-card-title">
                    <FontAwesomeIcon icon={faCoins} />
                    MRR, last 90 days
                  </h3>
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
                  <h3 className="chart-card-title">
                    <FontAwesomeIcon icon={faUserMinus} />
                    Subscriber churn, monthly
                  </h3>
                  <MonthlyRateChart
                    months={churn}
                    rate={(month) => month.churnRate}
                    details={(month) =>
                      `${formatNumber(month.churned)} of ${formatNumber(month.actives)} subscribers churned`
                    }
                    emptyMessage="No churn data yet from RevenueCat."
                    loading={loadingRevenue}
                  />
                </section>
                <section className="chart-card">
                  <h3 className="chart-card-title">
                    <FontAwesomeIcon icon={faWallet} />
                    Conversion to paying, monthly
                  </h3>
                  <MonthlyRateChart
                    months={conversion}
                    rate={(month) => month.conversionRate}
                    details={(month) =>
                      `${formatNumber(month.payingCustomers)} of ${formatNumber(month.newCustomers)} new customers started paying`
                    }
                    emptyMessage="No conversion data yet from RevenueCat."
                    loading={loadingRevenue}
                  />
                </section>
              </div>
            </div>

            <div className="charts-section">
              <h2 className="charts-section-title">Users</h2>
              <div className="charts-grid">
                <section className="chart-card">
                  <h3 className="chart-card-title">
                    <FontAwesomeIcon icon={faUserPlus} />
                    New users per day, last 90 days
                  </h3>
                  <TrendChart
                    history={dailyUsers}
                    metric="newUsers"
                    latestLabel="Today so far"
                    color={CHART_COLOR}
                    formatValue={formatNumber}
                    emptyMessage="No daily user data yet from Firebase Analytics."
                    loading={loadingDailyUsers}
                  />
                </section>
                <section className="chart-card">
                  <h3 className="chart-card-title">
                    <FontAwesomeIcon icon={faUsers} />
                    Daily active users, last 90 days
                  </h3>
                  <TrendChart
                    history={dailyUsers}
                    metric="activeUsers"
                    latestLabel="Today so far"
                    color={CHART_COLOR}
                    formatValue={formatNumber}
                    emptyMessage="No daily user data yet from Firebase Analytics."
                    loading={loadingDailyUsers}
                  />
                </section>
                <section className="chart-card">
                  <h3 className="chart-card-title">
                    <FontAwesomeIcon icon={faChartLine} />
                    Retention
                  </h3>
                  <RetentionChart
                    cohorts={retention?.cohorts ?? []}
                    emptyMessage="No retention stats saved yet."
                    loading={loadingRetention}
                  />
                </section>
              </div>
            </div>
          </>
        )}

        {tab === "users" && user && (
          <UsersTab
            key={focusUser?.uid ?? "search"}
            user={user}
            initialUser={focusUser}
            onViewFeedback={() => selectTab("feedback")}
          />
        )}

        {tab === "feedback" && user && (
          <FeedbackList user={user} onOpenUser={openUser} />
        )}

        {tab === "tools" && (
          <div className="charts-grid">
            <section className="chart-card">
              <h3 className="chart-card-title">
                <FontAwesomeIcon icon={faCodeBranch} />
                Minimum app version
              </h3>
              {user && <AppVersionsCard user={user} />}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
