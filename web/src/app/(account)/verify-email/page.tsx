"use client";

import { applyActionCode } from "firebase/auth";
import { useSearchParams } from "next/navigation";

import { Suspense, useEffect, useState } from "react";

import { useT } from "@/lib/i18n/I18nProvider";
import { FIREBASE_AUTH } from "@/services/firebase/firebase";

type Status = "verifying" | "success" | "error";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const { t } = useT();
  const [status, setStatus] = useState<Status>("verifying");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const oobCode = searchParams.get("oobCode");

    if (!oobCode) {
      setStatus("error");
      setErrorMessage(t("verifyEmail.invalidLink"));
      return;
    }

    applyActionCode(FIREBASE_AUTH, oobCode)
      .then(() => setStatus("success"))
      .catch(() => {
        setStatus("error");
        setErrorMessage(t("verifyEmail.expiredLink"));
      });
  }, [searchParams, t]);

  return (
    <main className="flex flex-1 flex-col p-10 md:p-20">
      <div className="text-center">
        {status === "verifying" && (
          <>
            <h1 className="text-2xl font-bold text-white">
              {t("verifyEmail.verifyingTitle")}
            </h1>
            <p className="mt-4 text-lg text-white">
              {t("verifyEmail.verifyingMessage")}
            </p>
          </>
        )}
        {status === "success" && (
          <>
            <h1 className="text-2xl font-bold text-white">
              {t("verifyEmail.successTitle")}
            </h1>
            <p className="mt-4 text-lg text-white">
              {t("verifyEmail.successMessage")}
            </p>
          </>
        )}
        {status === "error" && (
          <>
            <h1 className="text-2xl font-bold text-white">
              {t("verifyEmail.failedTitle")}
            </h1>
            <p className="mt-4 text-lg text-white">{errorMessage}</p>
          </>
        )}
      </div>
    </main>
  );
}

export default function VerifyEmail() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailContent />
    </Suspense>
  );
}
