import React from "react";

import { StyleSheet, View } from "react-native";

import { useNavigation } from "@react-navigation/native";

import FontAwesome5 from "@expo/vector-icons/build/FontAwesome5";

import { Button } from "@/design-system/components/buttons/Button";
import { IconButtonV2 } from "@/design-system/components/buttons/IconButtonV2";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { AccountButton } from "@/features/account/components/AccountButton";

import { FootNote } from "./FootNote";
import { RootHeaderArcs } from "./RootHeaderArcs";

type RootHeaderAction = {
  label: string;
  icon: keyof typeof FontAwesome5.glyphMap;
  onPress: () => void;
};

type RootHeaderProps = {
  title: string;
  subTitle?: string;
  icon?: keyof typeof FontAwesome5.glyphMap;
  accountButton?: boolean;
  rightButton?: React.ReactNode;
  back?: boolean;
  action?: RootHeaderAction;
};

export function RootHeader({
  title,
  subTitle,
  icon,
  accountButton,
  rightButton,
  back,
  action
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
        <View style={styles.titleBlock}>
          <View style={styles.titleRow}>
            {back && (
              <IconButtonV2
                icon="arrow-left"
                color={colors.white}
                onPress={backPress}
                size={"large"}
              />
            )}
            <Text
              type="title"
              color="white"
              numberOfLines={1}
              style={styles.title}
            >
              {title}
            </Text>
          </View>
          {subTitle && (
            <Text
              type="subHeader"
              color="white"
              numberOfLines={1}
              style={styles.subTitle}
            >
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

      {action && (
        <View style={styles.action}>
          <Button
            text={action.label}
            leadingIcon={action.icon}
            onPress={action.onPress}
            color={colors.primary}
            textColor={colors.white}
            size="small"
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  action: {
    marginTop: 8,
    position: "absolute",
    right: 24,
    top: "100%"
  },
  container: {
    position: "relative",
    zIndex: 1
  },
  headerRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
    paddingBottom: 24,
    paddingHorizontal: 24
  },
  subTitle: {
    lineHeight: 20
  },
  title: {
    flexShrink: 1
  },
  titleBlock: {
    flex: 1,
    height: 60,
    justifyContent: "center"
  },
  titleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8
  }
});
