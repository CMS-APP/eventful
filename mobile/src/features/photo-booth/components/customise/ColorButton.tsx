import { useTranslation } from "react-i18next";

import { useCallback } from "react";

import { StyleSheet, TouchableOpacity, View } from "react-native";

import { useNavigation } from "@react-navigation/native";

import { PhotoBoothStackNavigation } from "@/app/navigation";
import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";

interface ColorButtonProps {
  color: string;
  type: string;
  disabled?: boolean;
}

export function ColorButton({
  color,
  type,
  disabled = false
}: ColorButtonProps) {
  const { t } = useTranslation();
  const navigation = useNavigation<PhotoBoothStackNavigation>();
  const handlePress = useCallback(() => {
    navigation.navigate("PhotoBoothColorPicker", {
      type: type,
      color: color
    });
  }, [navigation, type, color]);

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled}
      style={[styles.flexContainer, disabled && styles.disabled]}
      hitSlop={getHitSlop("small")}
    >
      <View style={styles.container}>
        <Text type="body" style={styles.text}>
          {t(
            type === "text"
              ? "photoBooth.colorButton.textColor"
              : "photoBooth.colorButton.frameColor"
          )}
        </Text>
        <View style={[styles.colorBox, { backgroundColor: color }]} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  colorBox: {
    ...card.small,
    borderColor: colors.lightGray,
    borderRadius: 12,
    borderWidth: 2,
    height: 40,
    width: "100%"
  },
  container: {
    flexDirection: "column",
    gap: 6
  },
  disabled: {
    opacity: 0.4
  },
  flexContainer: {
    flex: 1
  },
  text: {
    marginLeft: 6,
    textAlign: "left"
  }
});
