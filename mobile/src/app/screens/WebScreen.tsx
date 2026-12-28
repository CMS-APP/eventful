import { useSafeAreaInsets } from "react-native-safe-area-context";
import WebView from "react-native-webview";

import { Platform, StyleSheet, View } from "react-native";

import { RouteProp } from "@react-navigation/native";

import { StackHeader } from "@/components/screen/StackHeader";
import { colors } from "@/design-system/tokens/colors";

export function WebScreen({ route }: { route: RouteProp<any, any> }) {
  const { title, uri } = route.params as { title: string; uri: string };
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === "ios" ? 0 : insets.top;

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: topInset,
          paddingLeft: insets.left,
          paddingRight: insets.right
        }
      ]}
    >
      <StackHeader modal title={title} />
      <WebView source={{ uri: uri }} style={styles.webView} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primary,
    flex: 1
  },
  webView: {
    backgroundColor: colors.primary
  }
});
