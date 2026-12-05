"use client";

import { faPaperPlane } from "@fortawesome/free-solid-svg-icons";
import Link from "next/link";
import ReCAPTCHA from "react-google-recaptcha";

import React, { useState } from "react";

import {
  AuthFormMessage,
  type AuthFormMessageState
} from "@/components/AuthFormMessage";
import { AuthShell } from "@/components/AuthShell";
import { Button } from "@/components/Button";
import { TextInput } from "@/components/TextInput";
import { BACKEND_URL } from "@/lib/backendUrl";
import { useT } from "@/lib/i18n/I18nProvider";
import { RECAPTCHA_SITE_KEY } from "@/lib/recaptcha";

declare global {
  interface Window {
    grecaptcha: {
      reset: () => void;
    };
  }
}

const FORGOT_PASSWORD_URL = `${BACKEND_URL}/forgotPassword`;

export default function ForgotPassword() {
  const { t, language } = useT();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<AuthFormMessageState>({
    text: "",
    type: ""
  });
  const [recaptchaToken, setRecaptchaToken] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!recaptchaToken) {
      setMessage({
        text: t("forgotPassword.recaptchaRequired"),
        type: "error"
      });
      return;
    }

    if (!email) {
      setMessage({ text: t("forgotPassword.emailRequired"), type: "error" });
      return;
    }

    setIsLoading(true);
    setMessage({ text: "", type: "" });

    try {
      const response = await fetch(FORGOT_PASSWORD_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          recaptchaToken,
          language
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText);
      }

      setMessage({
        text: t("forgotPassword.success"),
        type: "success"
      });

      setEmail("");
      setRecaptchaToken("");

      if (window.grecaptcha) {
        window.grecaptcha.reset();
      }
    } catch (error: unknown) {
      console.error("Error sending password reset email:", error);

      if (
        error instanceof Error &&
        error.message &&
        error.message.includes("Too many requests")
      ) {
        setMessage({
          text: t("forgotPassword.tooManyRequests"),
          type: "error"
        });
      } else {
        setMessage({
          text: t("forgotPassword.genericError"),
          type: "error"
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRecaptchaChange = (token: string | null) => {
    if (token) {
      setRecaptchaToken(token);
    }
  };

  return (
    <AuthShell
      eyebrow={t("forgotPassword.eyebrow")}
      title={
        <>
          {t("forgotPassword.titleLine1")}
          <br />
          {t("forgotPassword.titleLine2")}
        </>
      }
      description={t("forgotPassword.description")}
    >
      <h2 className="auth-form-title">{t("forgotPassword.formTitle")}</h2>
      <p className="auth-form-subtitle">{t("forgotPassword.formSubtitle")}</p>

      <form onSubmit={handleSubmit} className="auth-form-fields">
        <TextInput
          label={t("forgotPassword.emailLabel")}
          id="email"
          placeholder={t("forgotPassword.emailPlaceholder")}
          value={email}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setEmail(e.target.value)
          }
        />

        <ReCAPTCHA
          sitekey={RECAPTCHA_SITE_KEY}
          onChange={handleRecaptchaChange}
          size="normal"
          hl={language}
        />

        <AuthFormMessage text={message.text} type={message.type} />

        <Button
          type="submit"
          loading={isLoading}
          variant="primary"
          icon={faPaperPlane}
        >
          {t("forgotPassword.submit")}
        </Button>
      </form>

      <p className="auth-form-footer">
        {t("forgotPassword.remembered")}{" "}
        <Link href="/" className="auth-form-footer-link">
          {t("common.backToLogin")}
        </Link>
      </p>
    </AuthShell>
  );
}
