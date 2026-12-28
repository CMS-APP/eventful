import React, { useCallback, useMemo, useState } from "react";

import { BootContext } from "@/app/context/loading/BootContext";

const steps = [
  "app.boot.initialising",
  "app.boot.checkingAuthentication",
  "app.boot.checkingUpdates",
  "app.boot.checkingOnboarding",
  "app.boot.checkingPaywall",
  "app.boot.updatingInformation",
  "app.boot.checkingNotifications",
  "app.boot.finishingUp"
];

const TOTAL_STEPS = steps.length - 1;

const initialState = {
  progress: 0,
  currentStep: steps[0],
  totalSteps: TOTAL_STEPS
};

export const BootProvider = ({ children }: { children: React.ReactNode }) => {
  const [loadingState, setLoadingState] = useState(initialState);

  const startLoading = useCallback(() => {
    setLoadingState({
      progress: 0,
      currentStep: steps[0],
      totalSteps: TOTAL_STEPS
    });
  }, []);

  const nextStep = useCallback(() => {
    setLoadingState((prev) => ({
      ...prev,
      progress: prev.progress + 1,
      currentStep: steps[prev.progress + 1] || prev.currentStep
    }));
  }, []);

  const stopLoading = useCallback(() => {
    setLoadingState(initialState);
  }, []);

  const value = useMemo(
    () => ({ ...loadingState, startLoading, nextStep, stopLoading }),
    [loadingState, startLoading, nextStep, stopLoading]
  );

  return <BootContext.Provider value={value}>{children}</BootContext.Provider>;
};
