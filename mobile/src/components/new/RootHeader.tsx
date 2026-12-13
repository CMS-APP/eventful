import React from "react";

import { StyleSheet, View } from "react-native";

import { useNavigation } from "@react-navigation/native";

import FontAwesome5 from "@expo/vector-icons/build/FontAwesome5";

import { IconButtonV2 } from "@/design-system/components/buttons/IconButtonV2";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { AccountButton } from "@/features/account/components/AccountButton";

import { FootNote } from "./FootNote";
import { RootHeaderArcs } from "./RootHeaderArcs";

type RootHeaderProps = {
  title: string;
  subTitle?: string;
  icon?: keyof typeof FontAwesome5.glyphMap;
  accountButton?: boolean;
  rightButton?: React.ReactNode;
  back?: boolean;
};

export function RootHeader({
  title,
  subTitle,
  icon,
  accountButton,
  rightButton,
  back
}: RootHeaderProps) {
  const navigation = useNavigation();

  if (accountButton && rightButton) {
    const msg = "RootHeader cannot have both accountButton and rightButton";
    throw new Error(msg);
  }

  function backPress() {
    navigation.goBack();
  }

  return (
    <View style={styles.container}>
      <RootHeaderArcs />

      <View style={styles.headerRow}>
        <View>
          <View style={styles.titleRow}>
            {back && (
              <IconButtonV2
                icon="arrow-left"
                color={colors.white}
                onPress={backPress}
                size={"large"}
              />
            )}
            <Text type="title" color="white">
              {title}
            </Text>
          </View>
          {subTitle && (
            <Text type="subHeader" color="white">
              {subTitle}
            </Text>
          )}
        </View>

        {accountButton && <AccountButton />}
        {rightButton}
      </View>

      {icon && (
        <FootNote
          icon={icon}
          color={colors.secondary}
          colorLeft={colors.secondaryDark}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    zIndex: 1
  },
  headerRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingBottom: 24,
    paddingHorizontal: 24
  },
  titleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8
  }
});
