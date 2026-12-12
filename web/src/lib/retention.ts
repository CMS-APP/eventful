import { BACKEND_URL } from "@/lib/backendUrl";
import { HOUR_MS, readLocalCache, writeLocalCache } from "@/lib/localCache";

export interface PeriodCount {
  current: number;
  previous: number;
}

export interface RepeatRate {
  rate: number | null;
  hosts: number;
}

export interface RetentionCohort {
  month: string;
  signups: number;
  retention: (number | null)[];
}

export interface CountryStat {
  region: string;
  signups: PeriodCount;
  users: number;
  hostRate: number | null;
}

export interface LanguageShare {
  unsupported: number;
  known: number;
  rate: number | null;
}

export interface LanguageStat {
  language: string;
  signups: PeriodCount;
  users: number;
  hostRate: number | null;
}

export interface RetentionStats {
  generatedAt: string;
  currentMonth: string;
  headline: {
    signups: PeriodCount;
    newHosts: PeriodCount;
    activeHosts: PeriodCount;
    repeatHostRate: { current: RepeatRate; previous: RepeatRate };
  };
  totals: { signups: number; hosts: number; events: number };
  cohorts: RetentionCohort[];
  countries?: {
    top: CountryStat[];
    unknown: { signups: number; users: number };
  };
  languages?: {
    unsupportedShare: { current: LanguageShare; previous: LanguageShare };
    hostRate: { supported: number | null; unsupported: number | null };
    topUnsupported: LanguageStat[];
    unknown: { signups: number; users: number };
  };
}

export async function getRetentionStats(
  idToken: string
): Promise<RetentionStats | null> {
  const cacheKey = "stats:retention";
  const cached = readLocalCache<RetentionStats>(cacheKey, HOUR_MS);
  if (cached) return cached;

  const res = await fetch(`${BACKEND_URL}/stats/retention`, {
    headers: { Authorization: `Bearer ${idToken}` }
  });

  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`Failed to load retention stats (${res.status})`);
  }

  const result = (await res.json()) as RetentionStats;
  writeLocalCache(cacheKey, result);
  return result;
}
