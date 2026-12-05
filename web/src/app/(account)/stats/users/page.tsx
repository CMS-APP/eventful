"use client";

import {
  faArrowLeft,
  faChartColumn,
  faKey,
  faLaptop,
  faMapMarkerAlt,
  faMobileScreen
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";

import { useEffect, useMemo, useState } from "react";

import { Loading } from "@/components/Loading";
import { AuthProviderChart } from "@/features/stats/components/AuthProviderChart";
import { UnauthorizedAccess } from "@/features/stats/components/UnauthorizedAccess";
import { WorldMap } from "@/features/stats/components/WorldMap";
import { useAdminGuard } from "@/features/stats/hooks/useAdminGuard";
import {
  type CountryUserStats,
  type UserDeviceStatsRow,
  getUsersByCountryStats,
  getUsersForDeviceStats
} from "@/features/stats/services/database";
import {
  aggregateBy,
  aggregateDeviceType,
  compareVersionsDescending,
  regionName
} from "@/features/stats/utils/userStats";
import { formatNumber, formatPercent } from "@/lib/currency";
import { formatMediumUtcDate } from "@/lib/dates";
import { useT } from "@/lib/i18n/I18nProvider";

import "./users.css";

export default function UserStatsPage() {
  const { loading, isAdmin, checkingAdmin } = useAdminGuard();
  const { t, language } = useT();
  const [rows, setRows] = useState<UserDeviceStatsRow[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [countryStats, setCountryStats] = useState<CountryUserStats>({
    date: null,
    total: 0,
    byRegion: []
  });
  const [loadingCountryStats, setLoadingCountryStats] = useState(true);

  useEffect(() => {
    if (!isAdmin || checkingAdmin) return;
    async function fetchData() {
      setLoadingData(true);
      try {
        const list = await getUsersForDeviceStats();
        setRows(list);
      } catch (error) {
        console.error("Error fetching user stats:", error);
      } finally {
        setLoadingData(false);
      }
    }
    fetchData();
  }, [isAdmin, checkingAdmin]);

  useEffect(() => {
    if (!isAdmin || checkingAdmin) return;
    async function fetchCountryStats() {
      setLoadingCountryStats(true);
      try {
        const result = await getUsersByCountryStats();
        setCountryStats(result);
      } catch (error) {
        console.error("Error fetching users-by-country stats:", error);
      } finally {
        setLoadingCountryStats(false);
      }
    }
    fetchCountryStats();
  }, [isAdmin, checkingAdmin]);

  const stats = useMemo(() => {
    const total = rows.length;
    const byPlatform = aggregateBy(rows, "platform");
    const byAppVersion = aggregateBy(rows, "appVersion").sort((a, b) =>
      compareVersionsDescending(a.value, b.value)
    );
    const byDeviceType = aggregateDeviceType(rows);
    const byAuthProvider = aggregateBy(rows, "authProvider");

    return {
      total,
      byPlatform,
      byAppVersion,
      byDeviceType,
      byAuthProvider
    };
  }, [rows]);

  const countryMapData = useMemo(() => {
    const known = countryStats.byRegion.filter((r) => r.region !== "unknown");
    return {
      known: known.map((r) => ({ value: r.region, count: r.count })),
      knownTotal: known.reduce((sum, r) => sum + r.count, 0)
    };
  }, [countryStats]);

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
    <>
      <main className="flex flex-1 flex-col p-4 md:p-10">
        <div className="user-stats-container">
          <div className="user-stats-header">
            <Link href="/stats" className="user-stats-back-link">
              <FontAwesomeIcon icon={faArrowLeft} />
              <span>{t("stats.common.backToAdmin")}</span>
            </Link>
            <h1>{t("stats.users.title")}</h1>
            <p className="user-stats-subtitle">
              {t("stats.users.subtitle", {
                count: stats.total,
                number: formatNumber(stats.total, language)
              })}
            </p>
          </div>

          {loadingData && (
            <div
              className="user-stats-loading"
              role="status"
              aria-live="polite"
            >
              <span className="user-stats-spinner" aria-hidden />
              <span>{t("stats.users.loading")}</span>
            </div>
          )}

          {!loadingData && (
            <div className="user-stats-grid">
              <section className="user-stats-card">
                <h2 className="user-stats-card-title">
                  <FontAwesomeIcon icon={faMobileScreen} />
                  {t("stats.users.platform")}
                </h2>
                <ul className="user-stats-list">
                  {stats.byPlatform.map(({ value, count }) => (
                    <li key={value} className="user-stats-row">
                      <span className="user-stats-label">{value}</span>
                      <span className="user-stats-count">
                        {formatNumber(count, language)}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="user-stats-card">
                <h2 className="user-stats-card-title">
                  <FontAwesomeIcon icon={faLaptop} />
                  {t("stats.users.deviceType")}
                </h2>
                <ul className="user-stats-list">
                  {stats.byDeviceType.map(({ value, count }) => (
                    <li key={value} className="user-stats-row">
                      <span className="user-stats-label">
                        {t(`stats.deviceTypes.${value}`)}
                      </span>
                      <span className="user-stats-count">
                        {formatNumber(count, language)}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="user-stats-card">
                <h2 className="user-stats-card-title">
                  <FontAwesomeIcon icon={faChartColumn} />
                  {t("stats.users.appVersion")}
                </h2>
                <ul className="user-stats-list">
                  {stats.byAppVersion.map(({ value, count }) => (
                    <li key={value} className="user-stats-row">
                      <span className="user-stats-label">{value}</span>
                      <span className="user-stats-count">
                        {formatNumber(count, language)}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="user-stats-card">
                <h2 className="user-stats-card-title">
                  <FontAwesomeIcon icon={faKey} />
                  {t("stats.users.signInMethod")}
                </h2>
                <AuthProviderChart stats={stats.byAuthProvider} />
              </section>
            </div>
          )}

          {!loadingCountryStats && (
            <section className="user-stats-card user-stats-map-card">
              <h2 className="user-stats-card-title">
                <FontAwesomeIcon icon={faMapMarkerAlt} />
                {t("stats.users.byCountry")}
              </h2>
              {countryStats.date && countryStats.total > 0 && (
                <p className="user-stats-map-caption">
                  {t("stats.users.totalAsOf", {
                    total: formatNumber(countryStats.total, language),
                    date: formatMediumUtcDate(countryStats.date, language)
                  })}
                </p>
              )}
              <WorldMap
                data={countryMapData.known}
                total={countryMapData.knownTotal}
                loading={loadingCountryStats}
              />
              <ul className="user-stats-list user-stats-map-list">
                {countryStats.byRegion
                  .filter(({ region }) => region !== "unknown")
                  .map(({ region, count }) => (
                    <li
                      key={region}
                      className="user-stats-row user-stats-map-row"
                    >
                      <span className="user-stats-map-region">
                        <span className="user-stats-label">{region}</span>
                        <span className="user-stats-map-country-name">
                          {regionName(region, language)}
                        </span>
                      </span>
                      <span className="user-stats-map-count-group">
                        <span className="user-stats-count">
                          {formatNumber(count, language)}
                        </span>
                        {countryMapData.knownTotal > 0 && (
                          <span className="user-stats-map-percentage">
                            {formatPercent(
                              (count / countryMapData.knownTotal) * 100,
                              language
                            )}
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
              </ul>
            </section>
          )}
        </div>
      </main>
    </>
  );
}
