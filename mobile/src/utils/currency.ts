import * as RNLocalize from "react-native-localize";

import { getFormattingLocale } from "@/locale/i18n";

const REGION_CURRENCIES: Record<string, string> = {
  US: "USD",
  GB: "GBP",
  JP: "JPY",
  IN: "INR"
};

export function getDeviceCurrencyCode(): string {
  const deviceCurrency = RNLocalize.getCurrencies()[0];
  if (deviceCurrency) {
    return deviceCurrency;
  }
  const region = RNLocalize.getLocales()[0]?.countryCode ?? "US";
  return REGION_CURRENCIES[region] ?? "USD";
}

function currencyFormatter() {
  return new Intl.NumberFormat(getFormattingLocale(), {
    style: "currency",
    currency: getDeviceCurrencyCode()
  });
}

export function formatCurrency(value: number) {
  return currencyFormatter().format(value || 0);
}

export function getCurrencySymbolForDevice() {
  return currencyFormatter()
    .format(0)
    .replace(/[\d.,\s\u00a0\u202f-]/g, "")
    .trim();
}

function getDecimalSeparator() {
  return new Intl.NumberFormat(getFormattingLocale()).format(1.5).charAt(1);
}

export function parseAmount(text: string): number | null {
  const cleaned = text.replace(/[\s\u00a0\u202f']/g, "");
  if (cleaned === "") {
    return null;
  }

  const separatorIndex = Math.max(
    cleaned.lastIndexOf(","),
    cleaned.lastIndexOf(".")
  );
  if (separatorIndex === -1) {
    const whole = Number(cleaned);
    return Number.isFinite(whole) ? whole : null;
  }

  const separator = cleaned.charAt(separatorIndex);
  const integerPart = cleaned.slice(0, separatorIndex).replace(/[.,]/g, "");
  const fractionPart = cleaned.slice(separatorIndex + 1);
  const isGrouping =
    separator !== getDecimalSeparator() && /^\d{3}$/.test(fractionPart);

  const parsed = Number(
    isGrouping ? integerPart + fractionPart : `${integerPart}.${fractionPart}`
  );
  return Number.isFinite(parsed) ? parsed : null;
}

export function formatAmountForInput(value: number) {
  return new Intl.NumberFormat(getFormattingLocale(), {
    useGrouping: false,
    maximumFractionDigits: 2
  }).format(value);
}
