import { RequestLanguageProvider } from "@/lib/i18n/RequestLanguageProvider";

export default function TranslatedPageLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return <RequestLanguageProvider>{children}</RequestLanguageProvider>;
}
