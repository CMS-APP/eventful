"use client";

import { useT } from "@/lib/i18n/I18nProvider";

import "./Loading.css";

type LoadingProps = {
  message?: string;
};

export function Loading({ message }: LoadingProps) {
  const { t } = useT();
  return (
    <div className="loading-overlay" role="status" aria-live="polite">
      <div className="loading-container">
        <div className="loading-spinner" aria-hidden />
        <p className="loading-text">{message ?? t("common.loading")}</p>
      </div>
    </div>
  );
}
