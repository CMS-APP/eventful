"use client";

import { useRouter } from "next/navigation";

import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/Button";
import "@/components/EmptyState.css";
import { useT } from "@/lib/i18n/I18nProvider";

import "./not-found.css";

export default function NotFound() {
  const { t } = useT();
  const router = useRouter();

  return (
    <AppShell>
      <title>Eventful | Page Not Found</title>
      <main className="empty-state">
        <p className="empty-state-eyebrow">{t("notFound.eyebrow")}</p>
        <h1 className="not-found-numeral">404</h1>
        <h2 className="empty-state-title">{t("notFound.title")}</h2>
        <p className="empty-state-text">{t("notFound.message")}</p>
        <div className="empty-state-actions">
          <Button
            className="empty-state-primary"
            onClick={() => router.push("/")}
          >
            {t("notFound.returnHome")}
          </Button>
          <button
            type="button"
            className="empty-state-secondary"
            onClick={() => router.back()}
          >
            {t("notFound.goBack")}
          </button>
        </div>
      </main>
    </AppShell>
  );
}
