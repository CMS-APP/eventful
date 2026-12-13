import { useTranslation } from "react-i18next";

import { Platform, StyleSheet, TouchableOpacity, View } from "react-native";

import { useNavigation } from "@react-navigation/native";

import { FontAwesome5 } from "@expo/vector-icons";

import type { PhotoBoothStackNavigation } from "@/app/navigation";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { shadows } from "@/design-system/tokens/shadows";

type Tile = {
  key: string;
  label: string;
  icon: keyof typeof FontAwesome5.glyphMap;
  onPress: () => void;
};

interface PhotoBoothManageTilesProps {
  disabled: boolean;
}

export function PhotoBoothManageTiles({
  disabled
}: PhotoBoothManageTilesProps) {
  const { t } = useTranslation();
  const navigation = useNavigation<PhotoBoothStackNavigation>();

  const tiles: Tile[] = [
    {
      key: "customise",
      label: t("photoBooth.home.customise"),
      icon: "sliders-h",
      onPress: () => navigation.navigate("PhotoBoothCustomise")
    },
    ...(Platform.OS === "ios"
      ? [
          {
            key: "access",
            label: t("photoBooth.home.access"),
            icon: "key" as const,
            onPress: () => navigation.navigate("PhotoBoothGuidedAccessInfo")
          }
        ]
      : [])
  ];

  return (
    <View style={styles.container}>
      {tiles.map((tile) => (
        <TouchableOpacity
          key={tile.key}
          onPress={tile.onPress}
          disabled={disabled}
          hitSlop={getHitSlop("xSmall")}
          style={[styles.tile, disabled && styles.disabled]}
        >
          <FontAwesome5 name={tile.icon} size={18} color={colors.primary} />
          <Text type="caption" color={colors.primary} style={styles.label}>
            {tile.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 10
  },
  disabled: {
    opacity: 0.4
  },
  label: {
    fontFamily: "poppinsMedium",
    letterSpacing: 1,
    textTransform: "uppercase"
  },
  tile: {
    ...shadows.lightShadow,
    alignItems: "center",
    backgroundColor: colors.white,
    borderColor: colors.lightGray,
    borderRadius: 16,
    borderWidth: 0.5,
    flex: 1,
    gap: 8,
    height: 76,
    justifyContent: "center"
  }
});
