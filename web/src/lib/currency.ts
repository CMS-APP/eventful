import { localeFor } from "@/lib/dates";
import { DEFAULT_LANGUAGE, type Language } from "@/lib/i18n/config";

export function formatCurrency(
  value: number,
  language: Language = DEFAULT_LANGUAGE
): string {
  return value.toLocaleString(localeFor(language), {
    style: "currency",
    currency: "GBP",
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0
  });
}

export function formatNumber(
  value: number,
  language: Language = DEFAULT_LANGUAGE
): string {
  return value.toLocaleString(localeFor(language));
}

export function formatPercent(
  value: number,
  language: Language = DEFAULT_LANGUAGE,
  maximumFractionDigits = 1
): string {
  return (value / 100).toLocaleString(localeFor(language), {
    style: "percent",
    maximumFractionDigits
  });
}
