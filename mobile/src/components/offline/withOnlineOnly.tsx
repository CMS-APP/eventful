import { type ComponentType } from "react";

import { StyleSheet, View } from "react-native";

import { useNetwork } from "@/app/context/network/NetworkContext";

import { OfflineOverlay } from "./OfflineOverlay";

export function withOnlineOnly<P extends object>(Component: ComponentType<P>) {
  function OnlineOnly(props: P) {
    const { isOnline, reconnectCount } = useNetwork();

    return (
      <View style={styles.container}>
        <Component key={reconnectCount} {...props} />
        {!isOnline && <OfflineOverlay />}
      </View>
    );
  }

  return OnlineOnly;
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  }
});
