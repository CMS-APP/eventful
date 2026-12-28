const LOCALE = "en-GB";

export function formatCurrency(value: number): string {
  return value.toLocaleString(LOCALE, {
    style: "currency",
    currency: "GBP",
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0
  });
}

export function formatNumber(value: number): string {
  return value.toLocaleString(LOCALE);
}

export function formatPercent(
  value: number,
  maximumFractionDigits = 1
): string {
  return (value / 100).toLocaleString(LOCALE, {
    style: "percent",
    maximumFractionDigits
  });
}
