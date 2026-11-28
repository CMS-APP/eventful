import { useCallback } from "react";

import { useFocusEffect } from "@react-navigation/native";

import { useNetwork } from "@/app/context/network/NetworkContext";

export function useFocusRefresh(refresh: () => void) {
  const { reconnectCount } = useNetwork();

  useFocusEffect(
    useCallback(() => {
      refresh();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [refresh, reconnectCount])
  );
}
