"use client";

import { useUser } from "@/contexts/UserContext";
import { useT } from "@/lib/i18n/I18nProvider";

import "./page.css";

export default function Home() {
  const { t } = useT();
  const { user, userData } = useUser();
  const email = user?.email ?? "";
  const name = userData?.name ?? "";
  const username = userData?.username ?? "";

  return (
    <>
      <main className="flex flex-1 flex-col gap-4 p-4 md:flex-row md:gap-10 md:p-10">
        <div className="profile-container">
          <div className="profile-header">
            <h1>{t("account.title")}</h1>
            <p className="profile-subtitle">{t("account.subtitle")}</p>
          </div>

          <div className="profile-content">
            <div className="profile-card">
              <h2 className="profile-card-title">
                {t("account.profileTitle")}
              </h2>
              <div className="profile-info-grid">
                <div className="profile-info-item">
                  <span className="profile-info-label">
                    {t("account.email")}
                  </span>
                  <span className="profile-info-value">
                    {email || t("account.notSet")}
                  </span>
                </div>
                <div className="profile-info-item">
                  <span className="profile-info-label">
                    {t("account.name")}
                  </span>
                  <span className="profile-info-value">
                    {name || t("account.notSet")}
                  </span>
                </div>
                <div className="profile-info-item">
                  <span className="profile-info-label">
                    {t("account.username")}
                  </span>
                  <span className="profile-info-value">
                    {username || t("account.notSet")}
                  </span>
                </div>
              </div>
            </div>

            <div className="profile-section danger-zone">
              <h2 className="profile-section-title">
                {t("account.dangerZone")}
              </h2>
              <p className="profile-subtitle">{t("account.deleteInApp")}</p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
