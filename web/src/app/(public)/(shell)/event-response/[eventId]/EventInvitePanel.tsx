"use client";

import {
  faCalendar,
  faLocationDot,
  faSignsPost
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { useState } from "react";

import { useT } from "@/lib/i18n/I18nProvider";

import { EventGuest, EventGuestList } from "./EventGuestList";

interface EventInvitePanelProps {
  eventName: string;
  hostName: string;
  eventDateLabel: string;
  eventTimeLabel: string;
  eventEndLabel: { dateLabel: string; timeLabel: string } | null;
  eventAddress: string;
  eventDirections: string;
  guests: EventGuest[];
}

export function EventInvitePanel({
  eventName,
  hostName,
  eventDateLabel,
  eventTimeLabel,
  eventEndLabel,
  eventAddress,
  eventDirections,
  guests
}: EventInvitePanelProps) {
  const { t } = useT();
  const [showGuestList, setShowGuestList] = useState(false);

  return (
    <div className="event-response-panel event-response-panel--invite">
      <p className="event-response-eyebrow">{t("rsvp.invite.eyebrow")}</p>
      <h1 className="event-response-event-name">{eventName}</h1>
      <p className="event-response-hosted-by">
        {t("rsvp.invite.hostedBy")} <span>{hostName}</span>
      </p>

      <div className="event-response-divider" />

      <div className="event-response-detail">
        <FontAwesomeIcon
          icon={faCalendar}
          className="event-response-detail-icon"
        />
        <div>
          <p className="event-response-detail-label">
            {t("rsvp.invite.dateLabel")}
          </p>
          <p className="event-response-detail-value">{eventDateLabel}</p>
          {eventTimeLabel && (
            <p className="event-response-detail-sub">{eventTimeLabel}</p>
          )}
          {eventEndLabel && (
            <p className="event-response-detail-sub">
              {t("rsvp.invite.until", {
                date: eventEndLabel.dateLabel,
                time: eventEndLabel.timeLabel
              })}
            </p>
          )}
        </div>
      </div>

      <div className="event-response-detail">
        <FontAwesomeIcon
          icon={faLocationDot}
          className="event-response-detail-icon"
        />
        <div>
          <p className="event-response-detail-label">
            {t("rsvp.invite.locationLabel")}
          </p>
          <p className="event-response-detail-value event-response-detail-value--multiline">
            {eventAddress || t("rsvp.invite.noAddress")}
          </p>
        </div>
      </div>

      {eventDirections && (
        <div className="event-response-detail">
          <FontAwesomeIcon
            icon={faSignsPost}
            className="event-response-detail-icon"
          />
          <div>
            <p className="event-response-detail-label">
              {t("rsvp.invite.directionsLabel")}
            </p>
            <p className="event-response-detail-value event-response-detail-value--multiline">
              {eventDirections}
            </p>
          </div>
        </div>
      )}

      <EventGuestList
        guests={guests}
        expanded={showGuestList}
        onToggle={() => setShowGuestList((current) => !current)}
      />
    </div>
  );
}
