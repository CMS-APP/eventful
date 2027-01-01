import type { Metadata } from "next";

import { RequestLanguageProvider } from "@/lib/i18n/RequestLanguageProvider";
import { NO_INDEX } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Eventful | Forgot Password",
  robots: NO_INDEX
};

export default function TranslatedPageLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return <RequestLanguageProvider>{children}</RequestLanguageProvider>;
}
