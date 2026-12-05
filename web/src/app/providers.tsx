"use client";

import { UserProvider } from "@/contexts/UserContext";
import { BrowserLanguageProvider } from "@/lib/i18n/BrowserLanguageProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <BrowserLanguageProvider>
      <UserProvider>{children}</UserProvider>
    </BrowserLanguageProvider>
  );
}
