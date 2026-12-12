"use client";

import {
  faCoins,
  faFilter,
  faGlobe,
  faLanguage,
  faLayerGroup,
  faTableCells,
  faUserCheck,
  faUserMinus
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { useEffect, useState } from "react";

import { Loading } from "@/components/Loading";
import { CohortTable } from "@/features/stats/components/CohortTable";
import { CountryTable } from "@/features/stats/components/CountryTable";
import { FeatureTable } from "@/features/stats/components/FeatureTable";
import { FunnelChart } from "@/features/stats/components/FunnelChart";
import { LanguageTable } from "@/features/stats/components/LanguageTable";
import { TrendChart } from "@/features/stats/components/TrendChart";
import { UnauthorizedAccess } from "@/features/stats/components/UnauthorizedAccess";
import { CHART_COLOR } from "@/features/stats/constants";
import { useAdminGuard } from "@/features/stats/hooks/useAdminGuard";
import {
  type FeatureUsageDomain,
  type FunnelStep,
  getFeatureUsageStats,
  getFunnelStats
} from "@/lib/analytics";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/currency";
import { useT } from "@/lib/i18n/I18nProvider";
import { type RetentionStats, getRetentionStats } from "@/lib/retention";
import {
  type ChurnMonth,
  type ConversionMonth,
  type RevenueCatDailyStat,
  getRevenueCatStats
} from "@/lib/subscriptions";

import "./page.css";

const REVENUE_HISTORY_DAYS = 90;
const COMPARISON_DAYS = 30;

interface Headline {
  label: string;
  value: string | null;
  change: number | null;
  changeUnit?: "percent" | "points";
  loading: boolean;
  hint: string;
}

export default function Stats() {
  const { user, loading, isAdmin, checkingAdmin } = useAdminGuard();
  const { t, language } = useT();
  const [revenueHistory, setRevenueHistory] = useState<RevenueCatDailyStat[]>(
    []
  );
  const [churn, setChurn] = useState<ChurnMonth[]>([]);
  const [conversion, setConversion] = useState<ConversionMonth[]>([]);
  const [activeSubscriptions, setActiveSubscriptions] = useState<number | null>(
    null
  );
  const [paywallSteps, setPaywallSteps] = useState<FunnelStep[]>([]);
  const [loadingRevenue, setLoadingRevenue] = useState(true);
  const [loadingPaywall, setLoadingPaywall] = useState(true);
  const [retention, setRetention] = useState<RetentionStats | null>(null);
  const [loadingRetention, setLoadingRetention] = useState(true);
  const [features, setFeatures] = useState<FeatureUsageDomain[]>([]);
  const [loadingFeatures, setLoadingFeatures] = useState(true);

  useEffect(() => {
    if (checkingAdmin || !isAdmin || !user) return;

    async function getRevenue() {
      try {
        const idToken = await user!.getIdToken();
        const stats = await getRevenueCatStats(idToken, REVENUE_HISTORY_DAYS);
        setRevenueHistory(stats.history);
        setActiveSubscriptions(stats.activeSubscriptions);
        setChurn(stats.churn.filter((month) => !month.incomplete));
        setConversion(
          stats.conversionToPaying.filter((month) => !month.incomplete)
        );
      } catch (error) {
        console.error("Error fetching revenue stats:", error);
      } finally {
        setLoadingRevenue(false);
      }
    }

    async function getPaywall() {
      try {
        const idToken = await user!.getIdToken();
        setPaywallSteps(await getFunnelStats(idToken, 30, "paywall"));
      } catch (error) {
        console.error("Error fetching paywall funnel:", error);
      } finally {
        setLoadingPaywall(false);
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

    async function getFeatures() {
      try {
        const idToken = await user!.getIdToken();
        setFeatures(await getFeatureUsageStats(idToken, 30));
      } catch (error) {
        console.error("Error fetching feature usage:", error);
      } finally {
        setLoadingFeatures(false);
      }
    }

    getRevenue();
    getPaywall();
    getRetention();
    getFeatures();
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

  const latest = revenueHistory.at(-1);
  const previous = revenueHistory.at(-1 - COMPARISON_DAYS);

  function change(current?: number, before?: number) {
    if (current === undefined || !before) return null;
    return ((current - before) / before) * 100;
  }

  const retentionHeadline = retention?.headline;
  const repeatCurrent = retentionHeadline?.repeatHostRate.current.rate ?? null;
  const repeatPrevious =
    retentionHeadline?.repeatHostRate.previous.rate ?? null;

  const headlines: Headline[] = [
    {
      label: t("stats.overview.newHosts"),
      value: retentionHeadline
        ? formatNumber(retentionHeadline.newHosts.current, language)
        : null,
      change: change(
        retentionHeadline?.newHosts.current,
        retentionHeadline?.newHosts.previous
      ),
      loading: loadingRetention,
      hint: t("stats.overview.newHostsHint")
    },
    {
      label: t("stats.overview.activeHosts"),
      value: retentionHeadline
        ? formatNumber(retentionHeadline.activeHosts.current, language)
        : null,
      change: change(
        retentionHeadline?.activeHosts.current,
        retentionHeadline?.activeHosts.previous
      ),
      loading: loadingRetention,
      hint: t("stats.overview.activeHostsHint")
    },
    {
      label: t("stats.overview.repeatHostRate"),
      value:
        repeatCurrent !== null
          ? formatPercent(repeatCurrent * 100, language)
          : null,
      change:
        repeatCurrent !== null && repeatPrevious !== null
          ? (repeatCurrent - repeatPrevious) * 100
          : null,
      changeUnit: "points",
      loading: loadingRetention,
      hint: t("stats.overview.repeatHostRateHint")
    },
    {
      label: t("stats.overview.payingSubscribers"),
      value:
        activeSubscriptions !== null
          ? formatNumber(activeSubscriptions, language)
          : null,
      change: change(latest?.activeSubs, previous?.activeSubs),
      loading: loadingRevenue,
      hint: t("stats.overview.payingSubscribersHint")
    },
    {
      label: t("stats.overview.mrr"),
      value: latest ? formatCurrency(latest.mrr, language) : null,
      change: change(latest?.mrr, previous?.mrr),
      loading: loadingRevenue,
      hint: t("stats.overview.mrrHint")
    }
  ];

  return (
    <main className="flex flex-1 flex-col p-4 md:p-10">
      <div className="stats-container">
        <div className="stats-header">
          <h1>{t("stats.overview.title")}</h1>
          <p className="stats-subtitle">{t("stats.overview.subtitle")}</p>
        </div>

        <div className="stats-headlines">
          {headlines.map((headline) => (
            <div className="stats-headline" key={headline.label}>
              <span className="stats-headline-label">{headline.label}</span>
              <span className="stats-headline-value">
                {headline.value ?? (headline.loading ? "…" : "—")}
              </span>
              {headline.change !== null && (
                <span
                  className={`stats-headline-change ${headline.change >= 0 ? "is-up" : "is-down"}`}
                >
                  {headline.change >= 0 ? "▲" : "▼"}{" "}
                  {headline.changeUnit === "points"
                    ? t("stats.overview.points", {
                        value: Math.abs(headline.change).toFixed(1)
                      })
                    : formatPercent(Math.abs(headline.change), language)}
                </span>
              )}
              <span className="stats-headline-hint">{headline.hint}</span>
            </div>
          ))}
        </div>

        <div className="charts-section">
          <h2 className="charts-section-title">
            {t("stats.overview.retention")}
          </h2>
          <p className="charts-section-subtitle">
            {t("stats.overview.retentionSubtitle")}
          </p>
          <section className="chart-card chart-card-full">
            <h2 className="chart-card-title">
              <FontAwesomeIcon icon={faTableCells} />
              {t("stats.overview.cohortTable")}
            </h2>
            {loadingRetention ? (
              <div
                className="chart-card-loading"
                role="status"
                aria-live="polite"
              >
                <span className="chart-card-spinner" aria-hidden />
                <span>{t("common.loading")}</span>
              </div>
            ) : retention ? (
              <CohortTable
                cohorts={retention.cohorts}
                currentMonth={retention.currentMonth}
              />
            ) : (
              <p className="chart-card-empty">
                {t("stats.overview.noRetentionData")}
              </p>
            )}
          </section>
        </div>

        <div className="charts-section">
          <h2 className="charts-section-title">{t("stats.overview.growth")}</h2>
          <p className="charts-section-subtitle">
            {t("stats.overview.growthSubtitle")}
          </p>
          <div className="charts-grid">
            <section className="chart-card">
              <h2 className="chart-card-title">
                <FontAwesomeIcon icon={faGlobe} />
                {t("stats.overview.signupsByCountry")}
              </h2>
              {loadingRetention ? (
                <div
                  className="chart-card-loading"
                  role="status"
                  aria-live="polite"
                >
                  <span className="chart-card-spinner" aria-hidden />
                  <span>{t("common.loading")}</span>
                </div>
              ) : retention?.countries ? (
                <CountryTable countries={retention.countries.top} />
              ) : (
                <p className="chart-card-empty">
                  {t("stats.overview.noCountryData")}
                </p>
              )}
            </section>
            <section className="chart-card">
              <h2 className="chart-card-title">
                <FontAwesomeIcon icon={faLanguage} />
                {t("stats.overview.unsupportedLanguages")}
              </h2>
              {loadingRetention ? (
                <div
                  className="chart-card-loading"
                  role="status"
                  aria-live="polite"
                >
                  <span className="chart-card-spinner" aria-hidden />
                  <span>{t("common.loading")}</span>
                </div>
              ) : retention?.languages ? (
                <LanguageTable languages={retention.languages} />
              ) : (
                <p className="chart-card-empty">
                  {t("stats.overview.noLanguageData")}
                </p>
              )}
            </section>
          </div>
        </div>

        <div className="charts-section">
          <h2 className="charts-section-title">{t("stats.overview.money")}</h2>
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
                secondaryMetric="activeSubs"
                secondaryLabel={t("stats.overview.subscribers")}
                formatSecondaryValue={(value) => formatNumber(value, language)}
              />
            </section>
            <section className="chart-card">
              <h2 className="chart-card-title">
                <FontAwesomeIcon icon={faFilter} />
                {t("stats.overview.paywallFunnel")}
              </h2>
              <FunnelChart steps={paywallSteps} loading={loadingPaywall} />
            </section>
            <section className="chart-card">
              <h2 className="chart-card-title">
                <FontAwesomeIcon icon={faUserCheck} />
                {t("stats.overview.conversionToPaying")}
              </h2>
              <TrendChart
                history={conversion}
                metric="conversionRate"
                color={CHART_COLOR}
                formatValue={(value) => formatPercent(value, language)}
                emptyMessage={t("stats.overview.noSubscriptionData")}
                loading={loadingRevenue}
                startAtZero
                secondaryMetric="payingCustomers"
                secondaryLabel={t("stats.overview.payingCustomers")}
                formatSecondaryValue={(value) => formatNumber(value, language)}
              />
            </section>
            <section className="chart-card">
              <h2 className="chart-card-title">
                <FontAwesomeIcon icon={faUserMinus} />
                {t("stats.overview.churnRate")}
              </h2>
              <TrendChart
                history={churn}
                metric="churnRate"
                color={CHART_COLOR}
                formatValue={(value) => formatPercent(value, language)}
                emptyMessage={t("stats.overview.noSubscriptionData")}
                loading={loadingRevenue}
                startAtZero
                secondaryMetric="churned"
                secondaryLabel={t("stats.overview.churnedSubscriptions")}
                formatSecondaryValue={(value) => formatNumber(value, language)}
              />
            </section>
          </div>
        </div>

        <div className="charts-section">
          <h2 className="charts-section-title">
            {t("stats.overview.features")}
          </h2>
          <p className="charts-section-subtitle">
            {t("stats.overview.featuresSubtitle")}
          </p>
          <div className="charts-grid">
            <section className="chart-card chart-card-full">
              <h2 className="chart-card-title">
                <FontAwesomeIcon icon={faLayerGroup} />
                {t("stats.overview.featureUsage")}
              </h2>
              {loadingFeatures ? (
                <div
                  className="chart-card-loading"
                  role="status"
                  aria-live="polite"
                >
                  <span className="chart-card-spinner" aria-hidden />
                  <span>{t("common.loading")}</span>
                </div>
              ) : features.length > 0 ? (
                <FeatureTable domains={features} />
              ) : (
                <p className="chart-card-empty">
                  {t("stats.charts.noFeatureData")}
                </p>
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
