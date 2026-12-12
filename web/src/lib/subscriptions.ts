import { BACKEND_URL } from "@/lib/backendUrl";
import { HOUR_MS, readLocalCache, writeLocalCache } from "@/lib/localCache";

export interface RevenueCatDailyStat {
  date: string;
  mrr: number;
  proceeds: number;
  activeSubs: number;
}

export interface ChurnMonth {
  date: string;
  incomplete: boolean;
  actives: number;
  churned: number;
  churnRate: number;
}

export interface ConversionMonth {
  date: string;
  incomplete: boolean;
  newCustomers: number;
  payingCustomers: number;
  conversionRate: number;
}

export interface RevenueCatStats {
  history: RevenueCatDailyStat[];
  activeSubscriptions: number | null;
  churn: ChurnMonth[];
  conversionToPaying: ConversionMonth[];
}

export async function getRevenueCatStats(
  idToken: string,
  days = 30
): Promise<RevenueCatStats> {
  const cacheKey = `subscriptions:revenueCatStats:monthly:${days}`;
  const cached = readLocalCache<RevenueCatStats>(cacheKey, HOUR_MS);
  if (cached) return cached;

  const res = await fetch(`${BACKEND_URL}/subscriptions?days=${days}`, {
    headers: { Authorization: `Bearer ${idToken}` }
  });

  if (!res.ok) {
    throw new Error(`Failed to load subscription stats (${res.status})`);
  }

  const data = await res.json();
  const result = {
    history: Array.isArray(data.history) ? data.history : [],
    activeSubscriptions:
      typeof data.activeSubscriptions === "number"
        ? data.activeSubscriptions
        : null,
    churn: Array.isArray(data.churn) ? data.churn : [],
    conversionToPaying: Array.isArray(data.conversionToPaying)
      ? data.conversionToPaying
      : []
  };
  writeLocalCache(cacheKey, result);
  return result;
}
