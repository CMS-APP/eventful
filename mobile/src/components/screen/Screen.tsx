import {
  SafeAreaView,
  useSafeAreaInsets
} from "react-native-safe-area-context";

import React, { useContext } from "react";

import { ScrollView, StyleSheet, View } from "react-native";

import { BottomTabBarHeightContext } from "@react-navigation/bottom-tabs";

import { colors } from "@/design-system/tokens/colors";

import { RootHeader } from "./RootHeader";
import { StackHeader } from "./StackHeader";

type ScreenProps = {
  header?: React.ReactNode;
  fixed?: React.ReactNode;
  footer?: React.ReactNode;
  headerPadding?: boolean;
  handleScroll?: (event: any) => void;
  children?: React.ReactNode;
};

function getHeaderPadding(header: React.ReactNode) {
  if (!React.isValidElement(header)) return 0;
  if (header.type === RootHeader) return 60;
  if (header.type === StackHeader) return 16;
  return 0;
}

export function Screen({
  header,
  fixed,
  footer,
  headerPadding: withHeaderPadding = true,
  handleScroll,
  children
}: ScreenProps) {
  const tabBarHeight = useContext(BottomTabBarHeightContext) ?? 0;
  const insets = useSafeAreaInsets();
  const headerPadding = withHeaderPadding ? getHeaderPadding(header) : 0;
  const bottomInset = tabBarHeight ? 0 : insets.bottom;

  const containerStyle = {
    backgroundColor: header ? colors.primary : colors.white,
    marginBottom: tabBarHeight
  };

  const contentContainerStyle = {
    paddingTop: fixed ? 0 : headerPadding,
    paddingBottom: 24 + (footer ? 0 : bottomInset)
  };

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[styles.container, containerStyle]}
    >
      {header}
      <View style={styles.content}>
        {fixed && <View style={{ paddingTop: headerPadding }}>{fixed}</View>}
        <ScrollView
          contentContainerStyle={contentContainerStyle}
          onScroll={handleScroll}
          automaticallyAdjustKeyboardInsets
          keyboardShouldPersistTaps="handled"
        >
          <View>{children}</View>
        </ScrollView>
        {footer && (
          <View style={[styles.footer, { paddingBottom: 12 + bottomInset }]}>
            {footer}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  content: {
    backgroundColor: colors.white,
    flex: 1
  },
  footer: {
    paddingTop: 12
  }
});
