import { DEFAULT_LANGUAGE, type Language } from "@/lib/i18n/config";

const LOCALES: Record<Language, string> = {
  en: "en-GB",
  fr: "fr-FR",
  de: "de-DE"
};

export function localeFor(language: Language) {
  return LOCALES[language];
}

export function formatUtcDate(
  dateStr: string,
  options: Intl.DateTimeFormatOptions,
  language: Language = DEFAULT_LANGUAGE
): string {
  const date = new Date(`${dateStr}T00:00:00Z`);
  return date.toLocaleDateString(localeFor(language), {
    ...options,
    timeZone: "UTC"
  });
}

export function formatShortUtcDate(
  dateStr: string,
  language: Language = DEFAULT_LANGUAGE
): string {
  return formatUtcDate(dateStr, { month: "short", day: "numeric" }, language);
}

export function formatMediumUtcDate(
  dateStr: string,
  language: Language = DEFAULT_LANGUAGE
): string {
  return formatUtcDate(
    dateStr,
    { month: "short", day: "numeric", year: "numeric" },
    language
  );
}

export function formatDateTime(
  iso: string,
  language: Language = DEFAULT_LANGUAGE
): string {
  try {
    const date = new Date(iso);
    return date.toLocaleString(localeFor(language), {
      dateStyle: "medium",
      timeStyle: "short"
    });
  } catch {
    return iso;
  }
}

export function browserLocaleFor(language: Language) {
  if (typeof navigator === "undefined") return localeFor(language);
  const match = (navigator.languages ?? [navigator.language]).find(
    (candidate) => candidate.toLowerCase().split("-")[0] === language
  );
  return match ?? localeFor(language);
}

export function formatEventDateTime(
  dateTime: { seconds: number },
  language: Language = DEFAULT_LANGUAGE,
  locale: string = localeFor(language)
) {
  const date = new Date(dateTime.seconds * 1000);
  const formattedDate = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(date);
  const dateLabel =
    locale === "en-GB" ? formattedDate.replace(/,/g, "") : formattedDate;
  const timeLabel = new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
  return { dateLabel, timeLabel };
}

export function formatGalleryDate(
  date: string | null,
  language: Language = DEFAULT_LANGUAGE
) {
  if (!date) return null;
  return new Date(date)
    .toLocaleDateString(localeFor(language), {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric"
    })
    .toLocaleUpperCase(language);
}

export function formatTimeOfDay(timeCreated: string | null) {
  if (!timeCreated) return "";
  return new Date(timeCreated).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
}

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 60 * 60],
  ["month", 30 * 24 * 60 * 60],
  ["week", 7 * 24 * 60 * 60],
  ["day", 24 * 60 * 60],
  ["hour", 60 * 60],
  ["minute", 60]
];

export function formatTimeAgo(
  iso: string,
  language: Language = DEFAULT_LANGUAGE
): string {
  const seconds = (new Date(iso).getTime() - Date.now()) / 1000;
  const match = RELATIVE_UNITS.find(([, size]) => Math.abs(seconds) >= size);
  if (!match) return "Just now";
  const [unit, size] = match;
  return new Intl.RelativeTimeFormat(localeFor(language), {
    numeric: "auto"
  }).format(Math.round(seconds / size), unit);
}
