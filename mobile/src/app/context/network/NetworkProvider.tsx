import NetInfo from "@react-native-community/netinfo";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";

import { NetworkContext } from "@/app/context/network/NetworkContext";
import { isOnlineState } from "@/services/network";

export function NetworkProvider({ children }: { children: ReactNode }) {
  const [isOnline, setIsOnline] = useState(true);
  const [reconnectCount, setReconnectCount] = useState(0);
  const isOnlineRef = useRef(true);

  useEffect(
    () =>
      NetInfo.addEventListener((state) => {
        const online = isOnlineState(state);
        if (online && !isOnlineRef.current) {
          setReconnectCount((count) => count + 1);
        }
        isOnlineRef.current = online;
        setIsOnline(online);
      }),
    []
  );

  const value = useMemo(
    () => ({ isOnline, reconnectCount }),
    [isOnline, reconnectCount]
  );

  return (
    <NetworkContext.Provider value={value}>{children}</NetworkContext.Provider>
  );
}
