"use client";

import { useEffect, useState } from "react";

import { DocumentLanguage } from "./DocumentLanguage";
import { I18nProvider } from "./I18nProvider";
import {
  DEFAULT_LANGUAGE,
  type Language,
  detectBrowserLanguage
} from "./config";

export function BrowserLanguageProvider({
  children
}: {
  children: React.ReactNode;
}) {
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);

  useEffect(() => {
    setLanguage(detectBrowserLanguage());
  }, []);

  return (
    <I18nProvider language={language}>
      <DocumentLanguage language={language} />
      {children}
    </I18nProvider>
  );
}
