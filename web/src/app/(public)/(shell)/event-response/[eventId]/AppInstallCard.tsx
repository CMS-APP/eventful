"use client";

import { faApple, faGooglePlay } from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { APP_STORE_LINK, GOOGLE_PLAY_LINK } from "@/lib/appLinks";
import { useT } from "@/lib/i18n/I18nProvider";

export function AppInstallCard() {
  const { t } = useT();

  return (
    <div className="event-response-install">
      <div className="event-response-install-text">
        <p className="event-response-install-title">
          {t("common.installTitle")}
        </p>
        <p className="event-response-install-subtitle">
          {t("common.installSubtitle")}
        </p>
      </div>
      <div className="event-response-install-links">
        <a
          href={APP_STORE_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="event-response-install-link"
        >
          <FontAwesomeIcon icon={faApple} />
          App Store
        </a>
        <a
          href={GOOGLE_PLAY_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="event-response-install-link"
        >
          <FontAwesomeIcon icon={faGooglePlay} />
          Google Play
        </a>
      </div>
    </div>
  );
}
