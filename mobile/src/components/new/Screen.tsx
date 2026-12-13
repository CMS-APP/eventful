import { SafeAreaView } from "react-native-safe-area-context";

import React from "react";

import { ScrollView, StyleSheet, View } from "react-native";

import { colors } from "@/design-system/tokens/colors";
import { TAB_BAR_HEIGHT } from "@/features/main/components/TabBar";

import { RootHeader } from "./RootHeader";

type ScreenProps = {
  header?: React.ReactNode;
  handleScroll?: (event: any) => void;
  children?: React.ReactNode;
};

export function Screen({ header, handleScroll, children }: ScreenProps) {
  function getContentPaddingTop() {
    return React.isValidElement(header) && header.type === RootHeader ? 56 : 0;
  }

  const contentContainerStyle = {
    flexGrow: 1,
    paddingTop: getContentPaddingTop(),
    paddingBottom: 24
  };

  return (
    <SafeAreaView
      edges={["top", "bottom", "left", "right"]}
      style={styles.container}
    >
      {header}
      <ScrollView
        style={styles.content}
        contentContainerStyle={contentContainerStyle}
        onScroll={handleScroll}
      >
        <View>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primary,
    flex: 1,
    marginBottom: TAB_BAR_HEIGHT
  },
  content: {
    backgroundColor: colors.white,
    flex: 1
  }
});
