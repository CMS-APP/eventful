import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import { getLocales } from "expo-localization";

import de from "./de.json";
import en from "./en.json";
import fr from "./fr.json";

export const supportedLanguages = ["en", "fr", "de"] as const;
export type SupportedLanguage = (typeof supportedLanguages)[number];

export const toSupportedLanguage = (
  value: string | null | undefined
): SupportedLanguage | null => {
  const code = value?.split(/[-_]/)[0]?.toLowerCase();
  return supportedLanguages.includes(code as SupportedLanguage)
    ? (code as SupportedLanguage)
    : null;
};

export const getDeviceLanguage = (): SupportedLanguage =>
  getLocales()
    .map(({ languageCode }) => toSupportedLanguage(languageCode))
    .find((language) => language !== null) ?? "en";

export const appLanguage: SupportedLanguage =
  toSupportedLanguage(process.env.EXPO_PUBLIC_LANGUAGE) ?? getDeviceLanguage();

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    fr: { translation: fr },
    de: { translation: de }
  },
  lng: appLanguage,
  fallbackLng: "en",
  interpolation: { escapeValue: false },
  returnNull: false
});

const deviceRegion = getLocales()[0]?.regionCode;
const formattingLocale = deviceRegion
  ? `${appLanguage}-${deviceRegion}`
  : appLanguage;

export const getFormattingLocale = (): string => formattingLocale;

export default i18n;
