import type { UserDeviceStatsRow } from "@/features/stats/services/database";

export function regionName(region: string, language: string): string {
  try {
    return (
      new Intl.DisplayNames([language], { type: "region" }).of(region) ?? region
    );
  } catch {
    return region;
  }
}

export function aggregateBy(
  rows: UserDeviceStatsRow[],
  field: keyof UserDeviceStatsRow
): { value: string; count: number }[] {
  const map = new Map<string, number>();
  for (const row of rows) {
    const v = String(row[field] ?? "unknown");
    map.set(v, (map.get(v) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count);
}

const DEVICE_TYPES: Record<string, string> = {
  "1": "phone",
  "2": "tablet",
  "3": "desktop",
  "4": "tv"
};

export function deviceType(code: string): string {
  return DEVICE_TYPES[code] ?? "unknown";
}

export function aggregateDeviceType(
  rows: UserDeviceStatsRow[]
): { value: string; count: number }[] {
  const map = new Map<string, number>();
  for (const row of rows) {
    const type = deviceType(row.deviceType);
    map.set(type, (map.get(type) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count);
}

const AUTH_PROVIDER_LABEL_KEYS: Record<string, string> = {
  password: "stats.authProviders.email",
  "apple.com": "stats.authProviders.apple",
  "google.com": "stats.authProviders.google"
};

export function authProviderLabelKey(value: string): string {
  return AUTH_PROVIDER_LABEL_KEYS[value] ?? "stats.common.unknown";
}

const AUTH_PROVIDER_COLORS: Record<string, string> = {
  password: "#3987e5",
  "apple.com": "#d95926",
  "google.com": "#199e70"
};

const AUTH_PROVIDER_UNKNOWN_COLOR = "#6b7280";

export function authProviderColor(value: string): string {
  return AUTH_PROVIDER_COLORS[value] ?? AUTH_PROVIDER_UNKNOWN_COLOR;
}

export function compareVersionsDescending(a: string, b: string): number {
  if (a === b) return 0;
  if (a === "unknown") return 1;
  if (b === "unknown") return -1;

  const aParts = a.split(".").map(Number);
  const bParts = b.split(".").map(Number);
  const length = Math.max(aParts.length, bParts.length);

  for (let i = 0; i < length; i++) {
    const an = aParts[i] || 0;
    const bn = bParts[i] || 0;
    if (an !== bn) return bn - an;
  }
  return 0;
}
