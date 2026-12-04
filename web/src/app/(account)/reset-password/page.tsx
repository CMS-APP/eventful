"use client";

import { faLock } from "@fortawesome/free-solid-svg-icons";
import { confirmPasswordReset, verifyPasswordResetCode } from "firebase/auth";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { Suspense, useEffect, useState } from "react";

import {
  AuthFormMessage,
  type AuthFormMessageState
} from "@/components/AuthFormMessage";
import { AuthShell } from "@/components/AuthShell";
import { Button } from "@/components/Button";
import { Loading } from "@/components/Loading";
import { TextInput } from "@/components/TextInput";
import { useT } from "@/lib/i18n/I18nProvider";
import { passwordValid } from "@/lib/validation";
import { FIREBASE_AUTH } from "@/services/firebase/firebase";

type CodeStatus = "checking" | "valid" | "invalid";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const oobCode = searchParams.get("oobCode");
  const { t } = useT();

  const [codeStatus, setCodeStatus] = useState<CodeStatus>("checking");
  const [codeError, setCodeError] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetComplete, setResetComplete] = useState(false);
  const [message, setMessage] = useState<AuthFormMessageState>({
    text: "",
    type: ""
  });

  useEffect(() => {
    if (!oobCode) {
      setCodeStatus("invalid");
      setCodeError(t("resetPassword.invalidLink"));
      return;
    }

    verifyPasswordResetCode(FIREBASE_AUTH, oobCode)
      .then(() => setCodeStatus("valid"))
      .catch(() => {
        setCodeStatus("invalid");
        setCodeError(t("resetPassword.expiredLink"));
      });
  }, [oobCode, t]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!oobCode) return;

    if (!passwordValid(password)) {
      setMessage({
        text: t("validation.passwordRules"),
        type: "error"
      });
      return;
    }

    if (password !== confirmPassword) {
      setMessage({ text: t("resetPassword.mismatch"), type: "error" });
      return;
    }

    setIsSubmitting(true);
    setMessage({ text: "", type: "" });

    try {
      await confirmPasswordReset(FIREBASE_AUTH, oobCode, password);
      setResetComplete(true);
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code;
      setMessage({
        text:
          code === "auth/weak-password"
            ? t("validation.passwordRules")
            : t("resetPassword.genericError"),
        type: "error"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (codeStatus === "checking") {
    return <Loading message={t("resetPassword.checking")} />;
  }

  if (codeStatus === "invalid") {
    return (
      <AuthShell
        eyebrow={t("resetPassword.eyebrow")}
        title={
          <>
            {t("resetPassword.expiredTitleLine1")}
            <br />
            {t("resetPassword.expiredTitleLine2")}
          </>
        }
        description={t("resetPassword.expiredDescription")}
      >
        <h2 className="auth-form-title">{t("resetPassword.expiredHeading")}</h2>
        <p className="auth-form-subtitle">{codeError}</p>

        <p className="auth-form-footer">
          <Link href="/forgot-password" className="auth-form-footer-link">
            {t("resetPassword.requestNewLink")}
          </Link>
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow={t("resetPassword.eyebrow")}
      title={
        <>
          {t("resetPassword.titleLine1")}
          <br />
          {t("resetPassword.titleLine2")}
        </>
      }
      description={t("resetPassword.description")}
    >
      {resetComplete ? (
        <>
          <h2 className="auth-form-title">{t("resetPassword.updatedTitle")}</h2>
          <p className="auth-form-subtitle">
            {t("resetPassword.updatedMessage")}
          </p>

          <p className="auth-form-footer">
            <Link href="/" className="auth-form-footer-link">
              {t("common.backToLogin")}
            </Link>
          </p>
        </>
      ) : (
        <>
          <h2 className="auth-form-title">{t("resetPassword.formTitle")}</h2>
          <p className="auth-form-subtitle">
            {t("resetPassword.formSubtitle")}
          </p>

          <form onSubmit={handleSubmit} className="auth-form-fields">
            <TextInput
              id="password"
              label={t("resetPassword.newPasswordLabel")}
              placeholder={t("resetPassword.newPasswordPlaceholder")}
              password
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
            />
            <TextInput
              id="confirmPassword"
              label={t("resetPassword.confirmLabel")}
              placeholder={t("resetPassword.confirmPlaceholder")}
              password
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <AuthFormMessage text={message.text} type={message.type} />

            <Button
              type="submit"
              loading={isSubmitting}
              variant="primary"
              icon={faLock}
            >
              {t("resetPassword.submit")}
            </Button>
          </form>
        </>
      )}
    </AuthShell>
  );
}

export default function ResetPassword() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordContent />
    </Suspense>
  );
}
