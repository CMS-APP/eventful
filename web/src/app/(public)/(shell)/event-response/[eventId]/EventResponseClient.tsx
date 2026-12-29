"use client";

import { useEffect, useState } from "react";

import { BACKEND_URL } from "@/lib/backendUrl";
import { browserLocaleFor, formatEventDateTime, localeFor } from "@/lib/dates";
import { useT } from "@/lib/i18n/I18nProvider";

import { AppInstallCard } from "./AppInstallCard";
import { EventGuest } from "./EventGuestList";
import { EventInvitePanel } from "./EventInvitePanel";
import { EventRsvpForm } from "./EventRsvpForm";
import {
  LEGACY_EVENT_NAME,
  LEGACY_NO_ADDRESS,
  cleanLinkText
} from "./linkText";
import "./page.css";

export type EventLinkDetails = {
  hostId: string;
  hostName: string;
  eventName?: string;
  address?: string;
  directions?: string;
  dateTime: { seconds: number } | null;
  endDateTime?: { seconds: number } | null;
};

export function EventResponseClient({
  eventId,
  link
}: {
  eventId: string;
  link: EventLinkDetails | null;
}) {
  const { t, language } = useT();
  const hostId = link?.hostId ?? "";
  const hostName = link?.hostName ?? "";
  const eventName = cleanLinkText(link?.eventName, LEGACY_EVENT_NAME);
  const eventAddress = cleanLinkText(link?.address, LEGACY_NO_ADDRESS);
  const eventDirections = cleanLinkText(link?.directions, "");
  const eventDateTime = link?.dateTime ?? null;
  const eventEndDateTime = link?.endDateTime ?? null;
  const [guests, setGuests] = useState<EventGuest[]>([]);
  const [locale, setLocale] = useState(() => localeFor(language));

  useEffect(() => {
    setLocale(browserLocaleFor(language));
  }, [language]);

  async function fetchGuestList(id: string) {
    try {
      const res = await fetch(
        `${BACKEND_URL}/eventGuestList?eventId=${encodeURIComponent(id)}`
      );
      if (!res.ok) return;
      const data = await res.json();
      setGuests(data.guests ?? []);
    } catch (error) {
      console.error("Error fetching guest list:", error);
    }
  }

  const hasLink = link !== null;

  useEffect(() => {
    if (hasLink) fetchGuestList(eventId);
  }, [eventId, hasLink]);

  if (!hasLink) {
    return (
      <main className="event-response-page">
        <div className="event-response-shell">
          <div className="event-response-card">
            <div className="event-response-panel event-response-panel--rsvp">
              <h2 className="event-response-question">
                {t("rsvp.invite.invalidTitle")}
              </h2>
              <p className="event-response-subtitle">
                {t("rsvp.invite.invalidMessage")}
              </p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const { dateLabel: eventDateLabel, timeLabel: eventTimeLabel } = eventDateTime
    ? formatEventDateTime(eventDateTime, language, locale)
    : { dateLabel: "", timeLabel: "" };
  const eventEndLabel = eventEndDateTime
    ? formatEventDateTime(eventEndDateTime, language, locale)
    : null;

  const hostFirstName = hostName.split(" ")[0] || t("rsvp.invite.hostFallback");

  return (
    <main className="event-response-page">
      <div className="event-response-shell">
        <div className="event-response-card">
          <EventInvitePanel
            eventName={eventName || t("rsvp.invite.eventFallback")}
            hostName={hostName}
            eventDateLabel={eventDateLabel}
            eventTimeLabel={eventTimeLabel}
            eventEndLabel={eventEndLabel}
            eventAddress={eventAddress}
            eventDirections={eventDirections}
            guests={guests}
          />

          <EventRsvpForm
            eventId={eventId}
            hostId={hostId}
            eventName={eventName}
            hostFirstName={hostFirstName}
            onResponded={() => fetchGuestList(eventId)}
          />
        </div>

        <AppInstallCard />

        {hostName && (
          <p className="event-response-sent-by">
            {t("rsvp.invite.sentBy", { hostName })}
          </p>
        )}
      </div>
    </main>
  );
}
