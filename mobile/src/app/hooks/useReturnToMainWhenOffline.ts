import { useEffect } from "react";

import { StackActions } from "@react-navigation/native";

import { useNetwork } from "@/app/context/network/NetworkContext";
import { navigationRef } from "@/app/navigation";

export function useReturnToMainWhenOffline() {
  const { isOnline } = useNetwork();

  useEffect(() => {
    const rootState = navigationRef.isReady()
      ? navigationRef.getRootState()
      : undefined;
    if (isOnline || !rootState) return;

    const mainIndex = rootState.routes.findIndex(
      (route) => route.name === "Main"
    );
    if (mainIndex === -1) return;

    if (mainIndex !== rootState.index) {
      navigationRef.dispatch(StackActions.popTo("Main"));
    }

    for (const tab of rootState.routes[mainIndex].state?.routes ?? []) {
      const stack = tab.state;
      if (tab.name !== "PhotoBooth" && stack?.key && (stack.index ?? 0) > 0) {
        navigationRef.dispatch({
          ...StackActions.popToTop(),
          target: stack.key
        });
      }
    }
  }, [isOnline]);
}
