import { localeFor } from "@/lib/dates";

export function formatCurrency(value: number, language = "en"): string {
  return value.toLocaleString(localeFor(language), {
    style: "currency",
    currency: "GBP",
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0
  });
}

export function formatNumber(value: number, language = "en"): string {
  return value.toLocaleString(localeFor(language));
}

export function formatPercent(
  value: number,
  language = "en",
  maximumFractionDigits = 1
): string {
  return (value / 100).toLocaleString(localeFor(language), {
    style: "percent",
    maximumFractionDigits
  });
}
