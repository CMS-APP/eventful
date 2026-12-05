"use client";

import { faLock } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { Button } from "@/components/Button";
import "@/components/EmptyState.css";
import { useT } from "@/lib/i18n/I18nProvider";

interface UnauthorizedAccessProps {
  title?: string;
  message?: string;
  showBackButton?: boolean;
}

export function UnauthorizedAccess({
  title,
  message,
  showBackButton = true
}: UnauthorizedAccessProps) {
  const { t } = useT();

  return (
    <main className="empty-state">
      <p className="empty-state-eyebrow">{t("stats.unauthorized.eyebrow")}</p>
      <FontAwesomeIcon icon={faLock} className="empty-state-icon" />
      <h1 className="empty-state-title">
        {title ?? t("stats.unauthorized.title")}
      </h1>
      <p className="empty-state-text">
        {message ?? t("stats.unauthorized.message")}
      </p>

      {showBackButton && (
        <div className="empty-state-actions">
          <Button
            className="empty-state-primary"
            onClick={() => (window.location.href = "/account")}
          >
            {t("stats.unauthorized.back")}
          </Button>
        </div>
      )}
    </main>
  );
}
