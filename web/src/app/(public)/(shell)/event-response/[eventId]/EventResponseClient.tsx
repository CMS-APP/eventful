"use client";

import { useEffect, useState } from "react";

import { BACKEND_URL } from "@/lib/backendUrl";
import { formatEventDateTime } from "@/lib/dates";
import { useT } from "@/lib/i18n/I18nProvider";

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
  dateTime: { seconds: number } | null;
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
  const eventDateTime = link?.dateTime ?? null;
  const [guests, setGuests] = useState<EventGuest[]>([]);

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
    ? formatEventDateTime(eventDateTime, language)
    : { dateLabel: "", timeLabel: "" };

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
            eventAddress={eventAddress}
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

        {hostName && (
          <p className="event-response-sent-by">
            {t("rsvp.invite.sentBy", { hostName })}
          </p>
        )}
      </div>
    </main>
  );
}
