"use client";

import {
  faCheck,
  faClock,
  faPaperPlane,
  faXmark
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import ReCAPTCHA from "react-google-recaptcha";

import { useRef, useState } from "react";

import { Button } from "@/components/Button";
import { TextInput } from "@/components/TextInput";
import { BACKEND_URL } from "@/lib/backendUrl";
import { getOrCreateDeviceId } from "@/lib/deviceId";
import { useT } from "@/lib/i18n/I18nProvider";
import { RECAPTCHA_SITE_KEY } from "@/lib/recaptcha";

const RESPONSES = [
  {
    key: "Accept",
    labelKey: "rsvp.form.accept",
    icon: faCheck,
    modifier: "accept"
  },
  {
    key: "Maybe",
    labelKey: "rsvp.form.maybe",
    icon: faClock,
    modifier: "maybe"
  },
  {
    key: "Decline",
    labelKey: "rsvp.form.decline",
    icon: faXmark,
    modifier: "decline"
  }
] as const;

const COOLDOWN_SECONDS_PATTERN = /(\d+)\s*seconds?/i;

interface EventRsvpFormProps {
  eventId: string;
  hostId: string;
  eventName: string;
  hostFirstName: string;
  onResponded: () => void;
}

export function EventRsvpForm({
  eventId,
  hostId,
  eventName,
  hostFirstName,
  onResponded
}: EventRsvpFormProps) {
  const { t } = useT();
  const [response, setResponse] = useState<null | string>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [formMessage, setFormMessage] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const recaptchaRef = useRef<ReCAPTCHA | null>(null);

  function handleResponse(type: string) {
    setResponse((current) => (current === type ? null : type));
  }

  async function sendResponse() {
    if (isLoading) return;
    setFormMessage(null);

    if (!name) {
      setFormMessage({ type: "error", text: t("rsvp.form.nameRequired") });
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormMessage({ type: "error", text: t("rsvp.form.emailInvalid") });
      return;
    }

    if (!response) {
      setFormMessage({ type: "error", text: t("rsvp.form.responseRequired") });
      return;
    }

    if (!recaptchaRef.current) return;

    setIsLoading(true);

    const recaptchaToken = await recaptchaRef.current.executeAsync();
    recaptchaRef.current.reset();
    if (!recaptchaToken) {
      setFormMessage({ type: "error", text: t("rsvp.form.recaptchaFailed") });
      setIsLoading(false);
      return;
    }

    const deviceId = getOrCreateDeviceId();

    try {
      const res = await fetch(`${BACKEND_URL}/respondToEvent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hostId,
          eventName,
          eventId,
          response: response.toLowerCase(),
          name,
          email: email ? email.toLowerCase() : "",
          recaptchaToken,
          deviceId
        })
      });

      const data = await res.text();
      if (!res.ok) {
        const seconds = Number(data.match(COOLDOWN_SECONDS_PATTERN)?.[1]);
        const text =
          res.status === 429
            ? t("rsvp.form.cooldown", {
                minutes: Math.max(1, Math.ceil((seconds || 60) / 60))
              })
            : t("rsvp.form.genericError");
        setFormMessage({ type: "error", text });
        setIsLoading(false);
        return;
      }

      setFormMessage({
        type: "success",
        text: t(
          data.trim() === "Response updated"
            ? "rsvp.form.updated"
            : "rsvp.form.recorded"
        )
      });
      setName("");
      setEmail("");
      setResponse(null);
      onResponded();
    } catch (error) {
      console.error("Error sending response:", error);
      if (recaptchaRef.current) recaptchaRef.current.reset();
      setFormMessage({
        type: "error",
        text: t("rsvp.form.genericError")
      });
    }

    setIsLoading(false);
  }

  const canSubmit = !!response && !!name;

  return (
    <div className="event-response-panel event-response-panel--rsvp">
      <h2 className="event-response-question">{t("rsvp.form.question")}</h2>
      <p className="event-response-subtitle">
        {t("rsvp.form.subtitle", { hostName: hostFirstName })}
      </p>

      <div className="event-response-choices">
        {RESPONSES.map(({ key, labelKey, icon, modifier }) => (
          <button
            key={key}
            type="button"
            className={`event-response-choice event-response-choice--${modifier}${
              response === key ? " is-selected" : ""
            }`}
            onClick={() => handleResponse(key)}
          >
            <FontAwesomeIcon icon={icon} />
            <span>{t(labelKey)}</span>
          </button>
        ))}
      </div>

      <div className="event-response-fields">
        <TextInput
          id="rsvp-name"
          label={t("rsvp.form.nameLabel")}
          placeholder={t("rsvp.form.namePlaceholder")}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <TextInput
          id="rsvp-email"
          label={
            <>
              {t("rsvp.form.emailLabel")}{" "}
              <span className="event-response-optional">
                {t("rsvp.form.optional")}
              </span>
            </>
          }
          type="email"
          placeholder={t("rsvp.form.emailPlaceholder")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      {formMessage && (
        <p
          className={`event-response-message event-response-message--${formMessage.type}`}
          role="status"
        >
          {formMessage.text}
        </p>
      )}

      <Button
        variant="primary"
        disabled={!canSubmit}
        loading={isLoading}
        icon={faPaperPlane}
        onClick={sendResponse}
      >
        {isLoading ? t("rsvp.form.sending") : t("rsvp.form.reply")}
      </Button>
      <p className="event-response-footnote">{t("rsvp.form.footnote")}</p>

      <ReCAPTCHA
        ref={recaptchaRef}
        sitekey={RECAPTCHA_SITE_KEY}
        size="invisible"
      />
    </div>
  );
}
