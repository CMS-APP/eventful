"use client";

import { useState } from "react";

import { Button } from "@/components/Button";
import { useUser } from "@/contexts/UserContext";
import { DeleteAccountModal } from "@/features/account/components/DeleteAccountModal";
import { useT } from "@/lib/i18n/I18nProvider";
import { deleteUserAccount } from "@/services/firebase/user";

import "./page.css";

export default function Home() {
  const { t } = useT();
  const { user, userData } = useUser();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [password, setPassword] = useState("");

  function closeDeleteModal() {
    setIsModalOpen(false);
    setPassword("");
  }

  async function passwordInputAccountDeletion() {
    if (!user || !user.email) {
      throw new Error("No user found");
    }

    await deleteUserAccount(user, password);
    closeDeleteModal();
  }

  const email = userData?.email ?? "";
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
              <div className="profile-buttons-grid">
                <Button variant="danger" onClick={() => setIsModalOpen(true)}>
                  {t("account.deleteAccount")}
                </Button>
              </div>
            </div>
          </div>
        </div>

        <DeleteAccountModal
          isOpen={isModalOpen}
          password={password}
          setPassword={setPassword}
          onClose={closeDeleteModal}
          onDelete={passwordInputAccountDeletion}
        />
      </main>
    </>
  );
}
