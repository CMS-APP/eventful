"use client";

import { useEffect } from "react";

import type { Language } from "./config";

export function DocumentLanguage({ language }: { language: Language }) {
  useEffect(() => {
    const previous = document.documentElement.lang;
    document.documentElement.lang = language;
    return () => {
      document.documentElement.lang = previous;
    };
  }, [language]);
  return null;
}
