import { appLanguage } from "@/locale/i18n";

const percentFormatter = new Intl.NumberFormat(appLanguage, {
  style: "percent",
  maximumFractionDigits: 0
});

export function formatPercent(fraction: number): string {
  return percentFormatter.format(fraction);
}
