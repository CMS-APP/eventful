"use client";

import { useEffect, useState } from "react";

import { BACKEND_URL } from "@/lib/backendUrl";
import { formatEventDateTime } from "@/lib/dates";
import { useT } from "@/lib/i18n/I18nProvider";
import { checkEventLink } from "@/services/firebase/firebaseFunctions";

import { EventGuest } from "./EventGuestList";
import { EventInvitePanel } from "./EventInvitePanel";
import { EventRsvpForm } from "./EventRsvpForm";
import {
  LEGACY_EVENT_NAME,
  LEGACY_NO_ADDRESS,
  cleanLinkText
} from "./linkText";
import "./page.css";

export function EventResponseClient({ eventId }: { eventId: string }) {
  const { t, language } = useT();
  const [hostId, setHostId] = useState("");
  const [hostName, setHostName] = useState("");
  const [eventName, setEventName] = useState("");
  const [eventAddress, setEventAddress] = useState("");
  const [eventDateLabel, setEventDateLabel] = useState("");
  const [eventTimeLabel, setEventTimeLabel] = useState("");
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

  useEffect(() => {
    async function checkLink(id: string) {
      const data = await checkEventLink(id);

      if (!data) {
        console.warn("Invalid event link");
        return;
      }

      setHostId(data.userId);
      setHostName(data.hostName);
      setEventName(cleanLinkText(data.eventName, LEGACY_EVENT_NAME));
      setEventAddress(cleanLinkText(data.address, LEGACY_NO_ADDRESS));

      if (data.dateTime) {
        const { dateLabel, timeLabel } = formatEventDateTime(
          data.dateTime,
          language
        );
        setEventDateLabel(dateLabel);
        setEventTimeLabel(timeLabel);
      }
    }

    checkLink(eventId);
    fetchGuestList(eventId);
  }, [eventId, language]);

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
