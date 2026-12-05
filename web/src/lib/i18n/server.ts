import { headers } from "next/headers";

import {
  DEFAULT_LANGUAGE,
  LANGUAGE_HEADER,
  type Language,
  toLanguage
} from "./config";
import { createTranslator } from "./translate";

export async function getRequestLanguage(): Promise<Language> {
  return toLanguage((await headers()).get(LANGUAGE_HEADER)) ?? DEFAULT_LANGUAGE;
}

export async function getServerT() {
  return createTranslator(await getRequestLanguage());
}
