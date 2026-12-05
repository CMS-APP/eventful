"use client";

import { faUserGroup } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { useT } from "@/lib/i18n/I18nProvider";
import { getGuestInitials } from "@/lib/initials";

export type EventGuestResponse = "accept" | "maybe" | "decline";

export interface EventGuest {
  name: string;
  response: EventGuestResponse;
}

const GUEST_RESPONSE_LABEL_KEYS: Record<EventGuestResponse, string> = {
  accept: "rsvp.guests.going",
  maybe: "rsvp.guests.maybe",
  decline: "rsvp.guests.declined"
};

const GUEST_RESPONSE_ORDER: EventGuestResponse[] = [
  "accept",
  "maybe",
  "decline"
];

interface EventGuestListProps {
  guests: EventGuest[];
  expanded: boolean;
  onToggle: () => void;
}

export function EventGuestList({
  guests,
  expanded,
  onToggle
}: EventGuestListProps) {
  const { t, language } = useT();

  return (
    <div className="event-response-detail">
      <FontAwesomeIcon
        icon={faUserGroup}
        className="event-response-detail-icon"
      />
      <div className="event-response-guest-list-container">
        <p className="event-response-detail-label">{t("rsvp.guests.label")}</p>
        {guests.length > 0 ? (
          <>
            <div className="event-response-guest-summary">
              {GUEST_RESPONSE_ORDER.map((status) => (
                <span
                  key={status}
                  className={`event-response-guest-summary-item event-response-guest-summary-item--${status}`}
                >
                  {t(GUEST_RESPONSE_LABEL_KEYS[status])} (
                  {guests.filter((guest) => guest.response === status).length})
                </span>
              ))}
            </div>

            <button
              type="button"
              className="event-response-guest-toggle"
              onClick={onToggle}
            >
              {expanded ? t("rsvp.guests.hide") : t("rsvp.guests.seeWhosGoing")}
            </button>

            {expanded && (
              <div className="event-response-guest-list">
                {guests.map((guest, index) => (
                  <div
                    key={`${guest.name}-${index}`}
                    className="event-response-guest-row"
                  >
                    <div className="event-response-guest-avatar">
                      {getGuestInitials(guest.name)}
                    </div>
                    <span className="event-response-guest-name">
                      {guest.name}
                    </span>
                    <span
                      className={`event-response-guest-status event-response-guest-status--${guest.response}`}
                    >
                      <span className="event-response-guest-status-dot" />
                      {t(
                        GUEST_RESPONSE_LABEL_KEYS[guest.response]
                      ).toLocaleUpperCase(language)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <p className="event-response-detail-value">
            {t("rsvp.guests.noReplies")}
          </p>
        )}
      </div>
    </div>
  );
}
