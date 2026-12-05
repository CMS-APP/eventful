export const SUPPORTED_LANGUAGES = ["en", "fr", "de"] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];
export const DEFAULT_LANGUAGE: Language = "en";
export const LANGUAGE_COOKIE = "eventful_lang";
export const LANGUAGE_HEADER = "x-eventful-lang";
export const LANGUAGE_QUERY_PARAM = "lang";

export function toLanguage(value: string | null | undefined): Language | null {
  const code = value?.trim().replace("_", "-").split("-")[0]?.toLowerCase();
  return SUPPORTED_LANGUAGES.includes(code as Language)
    ? (code as Language)
    : null;
}

export function languageFromAcceptLanguage(
  header: string | null | undefined
): Language | null {
  const ranked = (header ?? "")
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const quality = params
        .map((param) => param.trim())
        .find((param) => param.startsWith("q="));
      return { tag, quality: quality ? Number(quality.slice(2)) : 1 };
    })
    .filter(({ tag, quality }) => tag && quality > 0)
    .sort((a, b) => b.quality - a.quality);

  for (const { tag } of ranked) {
    const language = toLanguage(tag);
    if (language) {
      return language;
    }
  }
  return null;
}

export function detectBrowserLanguage(): Language {
  const cookieValue = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(`${LANGUAGE_COOKIE}=`))
    ?.split("=")[1];
  return (
    toLanguage(cookieValue) ??
    navigator.languages.map(toLanguage).find((language) => language) ??
    DEFAULT_LANGUAGE
  );
}
