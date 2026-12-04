import { cookies, headers } from "next/headers";

import {
  DEFAULT_LANGUAGE,
  LANGUAGE_COOKIE,
  LANGUAGE_HEADER,
  type Language,
  languageFromAcceptLanguage,
  toLanguage
} from "./config";
import { createTranslator } from "./translate";

export async function getRequestLanguage(): Promise<Language> {
  const requestHeaders = await headers();
  const cookieStore = await cookies();
  return (
    toLanguage(requestHeaders.get(LANGUAGE_HEADER)) ??
    toLanguage(cookieStore.get(LANGUAGE_COOKIE)?.value) ??
    languageFromAcceptLanguage(requestHeaders.get("accept-language")) ??
    DEFAULT_LANGUAGE
  );
}

export async function getServerT() {
  return createTranslator(await getRequestLanguage());
}
