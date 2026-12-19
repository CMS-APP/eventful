import { BACKEND_URL } from "@/lib/backendUrl";
import { MINUTE_MS, readLocalCache, writeLocalCache } from "@/lib/localCache";

export interface DailyUserStat {
  date: string;
  newUsers: number;
  activeUsers: number;
}

export async function getDailyUserStats(
  idToken: string,
  days = 90
): Promise<DailyUserStat[]> {
  const cacheKey = `analytics:dailyUsers:${days}`;
  const cached = readLocalCache<DailyUserStat[]>(cacheKey, 5 * MINUTE_MS);
  if (cached) return cached;

  const res = await fetch(`${BACKEND_URL}/stats/daily-users?days=${days}`, {
    headers: { Authorization: `Bearer ${idToken}` }
  });

  if (!res.ok) {
    throw new Error(`Failed to load daily user stats (${res.status})`);
  }

  const data = await res.json();
  const result = Array.isArray(data.history) ? data.history : [];
  writeLocalCache(cacheKey, result);
  return result;
}

export async function getRealtimeActiveUsers(idToken: string): Promise<number> {
  const res = await fetch(`${BACKEND_URL}/stats/realtime-users`, {
    headers: { Authorization: `Bearer ${idToken}` }
  });

  if (!res.ok) {
    throw new Error(`Failed to load realtime users (${res.status})`);
  }

  const data = await res.json();
  return typeof data.activeUsers === "number" ? data.activeUsers : 0;
}
