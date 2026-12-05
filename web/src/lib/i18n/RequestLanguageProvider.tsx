import { DocumentLanguage } from "./DocumentLanguage";
import { I18nProvider } from "./I18nProvider";
import { getRequestLanguage } from "./server";

export async function RequestLanguageProvider({
  children
}: {
  children: React.ReactNode;
}) {
  const language = await getRequestLanguage();
  return (
    <I18nProvider language={language}>
      <DocumentLanguage language={language} />
      {children}
    </I18nProvider>
  );
}
