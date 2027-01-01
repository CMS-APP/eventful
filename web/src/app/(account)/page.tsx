"use client";

import { faRightToBracket } from "@fortawesome/free-solid-svg-icons";
import { type AuthProvider, signInWithEmailAndPassword } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";

import React, { useEffect, useState } from "react";

import { AuthShell } from "@/components/AuthShell";
import { Button } from "@/components/Button";
import { Loading } from "@/components/Loading";
import { OAuthButtons } from "@/components/OAuthButtons";
import { TextInput } from "@/components/TextInput";
import { useToast } from "@/contexts/ToastContext";
import { useUser } from "@/contexts/UserContext";
import { useT } from "@/lib/i18n/I18nProvider";
import { FIREBASE_AUTH } from "@/services/firebase/firebase";
import {
  appleProvider,
  googleProvider,
  signInWithExistingAccount
} from "@/services/firebase/oauth";

import "./page.css";

export default function WebApp() {
  const { t } = useT();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [appleSubmitting, setAppleSubmitting] = useState(false);
  const [checkingProvider, setCheckingProvider] = useState(false);
  const { user, loading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user && !checkingProvider) {
      router.push("/account");
    }
  }, [loading, user, checkingProvider, router]);

  function handleEmailChange(event: React.ChangeEvent<HTMLInputElement>) {
    setEmail(event.target.value);
  }

  function handlePasswordChange(event: React.ChangeEvent<HTMLInputElement>) {
    setPassword(event.target.value);
  }

  async function checkLogin() {
    setSubmitting(true);
    const auth = FIREBASE_AUTH;
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push("/account");
    } catch {
      toast.error(t("signIn.invalidCredentials"));
      setPassword("");
      setSubmitting(false);
    }
  }

  async function signInWithProvider(
    provider: AuthProvider,
    setProviderSubmitting: (submitting: boolean) => void,
    noAccountMessage: string,
    failedMessage: string
  ) {
    setProviderSubmitting(true);
    setCheckingProvider(true);
    try {
      if (await signInWithExistingAccount(provider)) {
        router.push("/account");
        return;
      }
      toast.error(noAccountMessage);
    } catch {
      toast.error(failedMessage);
    }
    setCheckingProvider(false);
    setProviderSubmitting(false);
  }

  function signInWithGoogle() {
    signInWithProvider(
      googleProvider(),
      setGoogleSubmitting,
      t("signIn.googleNoAccount"),
      t("signIn.googleFailed")
    );
  }

  function signInWithApple() {
    signInWithProvider(
      appleProvider(),
      setAppleSubmitting,
      t("signIn.appleNoAccount"),
      t("signIn.appleFailed")
    );
  }

  if (loading || (user && !checkingProvider)) {
    return <Loading />;
  }

  return (
    <AuthShell
      eyebrow={t("signIn.eyebrow")}
      title={
        <>
          {t("signIn.titleLine1")}
          <br />
          {t("signIn.titleLine2")}
        </>
      }
      description={t("signIn.description")}
      showDownloadLinks
    >
      <h2 className="auth-form-title">{t("signIn.formTitle")}</h2>
      <p className="auth-form-subtitle">{t("signIn.formSubtitle")}</p>

      <div className="auth-form-fields">
        <TextInput
          label={t("signIn.emailLabel")}
          placeholder={t("signIn.emailPlaceholder")}
          onChange={handleEmailChange}
          value={email}
          id="email"
        />

        <TextInput
          label={t("signIn.passwordLabel")}
          placeholder={t("signIn.passwordPlaceholder")}
          onChange={handlePasswordChange}
          value={password}
          password
          id="password"
        />
      </div>

      <Link href="/forgot-password" className="login-forgot-link">
        {t("signIn.forgotPassword")}
      </Link>

      <Button
        onClick={checkLogin}
        loading={submitting}
        variant="primary"
        icon={faRightToBracket}
      >
        {t("signIn.submit")}
      </Button>

      <OAuthButtons
        onApple={signInWithApple}
        onGoogle={signInWithGoogle}
        appleLoading={appleSubmitting}
        googleLoading={googleSubmitting}
      />
    </AuthShell>
  );
}
