import { createContext, useContext } from "react";

export interface NetworkContextValue {
  isOnline: boolean;
  reconnectCount: number;
}

export const NetworkContext = createContext<NetworkContextValue>({
  isOnline: true,
  reconnectCount: 0
});

export function useNetwork() {
  return useContext(NetworkContext);
}
