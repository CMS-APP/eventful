export const EVENT_DATE_LOCALES: Record<string, string> = {
  en: "en-GB",
  fr: "fr-FR",
  de: "de-DE"
};

export function localeFor(language: string) {
  return EVENT_DATE_LOCALES[language] ?? language;
}

export function formatUtcDate(
  dateStr: string,
  options: Intl.DateTimeFormatOptions,
  language = "en"
): string {
  const date = new Date(`${dateStr}T00:00:00Z`);
  return date.toLocaleDateString(localeFor(language), {
    ...options,
    timeZone: "UTC"
  });
}

export function formatShortUtcDate(dateStr: string, language = "en"): string {
  return formatUtcDate(dateStr, { month: "short", day: "numeric" }, language);
}

export function formatMediumUtcDate(dateStr: string, language = "en"): string {
  return formatUtcDate(
    dateStr,
    { month: "short", day: "numeric", year: "numeric" },
    language
  );
}

export function formatDateTime(iso: string, language = "en"): string {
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

export function formatEventDateTime(
  dateTime: { seconds: number },
  language = "en"
) {
  const date = new Date(dateTime.seconds * 1000);
  const locale = localeFor(language);
  const formattedDate = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(date);
  const dateLabel =
    language === "en" ? formattedDate.replace(/,/g, "") : formattedDate;
  const timeLabel = new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).format(date);
  return { dateLabel, timeLabel };
}

export function formatGalleryDate(date: string | null, language = "en") {
  if (!date) return null;
  return new Date(date)
    .toLocaleDateString(EVENT_DATE_LOCALES[language] ?? "en-GB", {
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
