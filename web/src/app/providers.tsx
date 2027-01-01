"use client";

import { ToastProvider } from "@/contexts/ToastContext";
import { UserProvider } from "@/contexts/UserContext";
import { I18nProvider } from "@/lib/i18n/I18nProvider";
import type { Language } from "@/lib/i18n/config";

export function Providers({
  language,
  children
}: {
  language: Language;
  children: React.ReactNode;
}) {
  return (
    <I18nProvider language={language}>
      <UserProvider>
        <ToastProvider>{children}</ToastProvider>
      </UserProvider>
    </I18nProvider>
  );
}
