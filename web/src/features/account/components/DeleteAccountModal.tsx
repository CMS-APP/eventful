"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";

import { Button } from "@/components/Button";
import { TextInput } from "@/components/TextInput";
import { useT } from "@/lib/i18n/I18nProvider";

import "./DeleteAccountModal.css";

type DeleteAccountModalProps = {
  isOpen: boolean;
  password: string;
  setPassword: (password: string) => void;
  onClose: () => void;
  onDelete: () => Promise<void>;
};

export function DeleteAccountModal({
  isOpen,
  password,
  setPassword,
  onClose,
  onDelete
}: DeleteAccountModalProps) {
  const { t } = useT();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setError("");
      setIsSubmitting(false);
      setIsAnimating(true);
    } else {
      const timeout = setTimeout(() => setIsAnimating(false), 300);
      return () => clearTimeout(timeout);
    }
  }, [isOpen]);

  const handlePasswordChange = (e: ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    if (error) {
      setError("");
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!password) {
      setError("account.passwordRequired");
      return;
    }

    setIsSubmitting(true);
    try {
      await onDelete();
    } catch {
      setError("account.incorrectPassword");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    (isOpen || isAnimating) && (
      <div
        className={`modal-overlay ${isOpen ? "fade-in" : "fade-out"}`}
        onClick={isSubmitting ? undefined : onClose}
      >
        <div
          className={`modal-container ${isOpen ? "slide-in" : "slide-out"}`}
          onClick={(e) => e.stopPropagation()}
        >
          <h2 className="modal-title">{t("account.deleteAccount")}</h2>
          <p className="modal-description">{t("account.deleteDescription")}</p>

          {error && <div className="modal-error">{t(error)}</div>}

          <form onSubmit={handleSubmit} className="modal-form">
            <div className="modal-input-group">
              <TextInput
                id="password"
                label={t("account.passwordLabel")}
                placeholder={t("account.passwordPlaceholder")}
                value={password}
                onChange={handlePasswordChange}
                password
                autoFocus
                disabled={isSubmitting}
              />
            </div>

            <div className="modal-buttons">
              <Button type="submit" variant="danger" loading={isSubmitting}>
                {t("account.deleteAccount")}
              </Button>

              <Button
                type="button"
                variant="muted"
                onClick={onClose}
                disabled={isSubmitting}
              >
                {t("account.cancel")}
              </Button>
            </div>
          </form>
        </div>
      </div>
    )
  );
}
