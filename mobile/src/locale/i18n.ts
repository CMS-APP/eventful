import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import { getLocales } from "expo-localization";

import de from "./de.json";
import en from "./en.json";
import fr from "./fr.json";

export const supportedLanguages = ["en", "fr", "de"] as const;
export type SupportedLanguage = (typeof supportedLanguages)[number];

const isSupported = (
  code: string | null | undefined
): code is SupportedLanguage =>
  supportedLanguages.includes(code as SupportedLanguage);

export const getDeviceLanguage = (): SupportedLanguage =>
  getLocales()
    .map(({ languageCode }) => languageCode)
    .find(isSupported) ?? "en";

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    fr: { translation: fr },
    de: { translation: de }
  },
  lng: isSupported(process.env.EXPO_PUBLIC_LANGUAGE)
    ? process.env.EXPO_PUBLIC_LANGUAGE
    : getDeviceLanguage(),
  fallbackLng: "en",
  interpolation: { escapeValue: false },
  returnNull: false
});

let formattingLocale: string | null = null;

export const getFormattingLocale = (): string => {
  if (formattingLocale === null) {
    const region = getLocales()[0]?.regionCode;
    formattingLocale = region ? `${i18n.language}-${region}` : i18n.language;
  }
  return formattingLocale;
};

export default i18n;
