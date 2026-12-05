import i18n from "@/locale/i18n";

export function isKnownCountry(code?: string | null): code is string {
  return !!code && i18n.exists(`countries.${code}`);
}

export function getCountryName(code: string): string {
  return i18n.t(`countries.${code}`);
}
