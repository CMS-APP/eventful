"use client";

import { createContext, useContext, useMemo } from "react";

import { DEFAULT_LANGUAGE, type Language } from "./config";
import { type Translate, createTranslator } from "./translate";

interface I18nContextValue {
  language: Language;
  t: Translate;
}

const I18nContext = createContext<I18nContextValue>({
  language: DEFAULT_LANGUAGE,
  t: createTranslator(DEFAULT_LANGUAGE)
});

export function I18nProvider({
  language,
  children
}: {
  language: Language;
  children: React.ReactNode;
}) {
  const value = useMemo(
    () => ({ language, t: createTranslator(language) }),
    [language]
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useT() {
  return useContext(I18nContext);
}
