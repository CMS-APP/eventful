import NetInfo, { NetInfoState } from "@react-native-community/netinfo";

export function isOnlineState(state: NetInfoState): boolean {
  return state.isConnected !== false && state.isInternetReachable !== false;
}

export async function checkIsOnline(): Promise<boolean> {
  try {
    return isOnlineState(await NetInfo.fetch());
  } catch {
    return true;
  }
}
