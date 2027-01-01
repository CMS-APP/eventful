import { formatPercent } from "@/lib/currency";

export interface Headline {
  label: string;
  value: string | null;
  loading: boolean;
  change: number | null;
  hint: string;
  live?: boolean;
}

export function percentChange(current: number, previous: number) {
  if (previous <= 0) return null;
  return ((current - previous) / previous) * 100;
}

export function HeadlineStats({ headlines }: { headlines: Headline[] }) {
  return (
    <div className="stats-headlines">
      {headlines.map((headline) => (
        <div
          className={`stats-headline${headline.live ? " is-live" : ""}`}
          key={headline.label}
        >
          <span className="stats-headline-label">
            {headline.live !== undefined && (
              <span className="stats-headline-live-dot" />
            )}
            {headline.label}
            {headline.live && <span className="stats-headline-live">Live</span>}
          </span>
          <span className="stats-headline-value">
            {headline.value ?? (headline.loading ? "…" : "-")}
          </span>
          {headline.change !== null && (
            <span
              className={`stats-headline-change ${headline.change >= 0 ? "is-up" : "is-down"}`}
            >
              {headline.change >= 0 ? "▲" : "▼"}{" "}
              {formatPercent(Math.abs(headline.change))}
            </span>
          )}
          <span className="stats-headline-hint">{headline.hint}</span>
        </div>
      ))}
    </div>
  );
}
