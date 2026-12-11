import { useTranslation } from "react-i18next";
import { ActivityIndicator } from "react-native-paper";
import ColorPicker from "react-native-wheel-color-picker";

import { useCallback, useState } from "react";

import { StyleSheet, View } from "react-native";

import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";

import {
  PhotoBoothStackNavigation,
  PhotoBoothStackParamList
} from "@/app/navigation";
import { Screen } from "@/components/screen/Screen";
import { Button } from "@/design-system/components/buttons/Button";
import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { usePhotoBoothSettings } from "@/features/photo-booth/context/settings/PhotoBoothSettingsContext";

export function PhotoBoothColorPicker() {
  const { t } = useTranslation();
  const route =
    useRoute<RouteProp<PhotoBoothStackParamList, "PhotoBoothColorPicker">>();
  const navigation = useNavigation<PhotoBoothStackNavigation>();

  const type = route.params?.type;
  const color = route.params?.color;

  const { setFrameColor, setTextColor } = usePhotoBoothSettings();

  const [currentColor, setCurrentColor] = useState(color || "#ffffff");

  const onColorChange = (color: string) => {
    setCurrentColor(color);
  };

  const saveColor = useCallback(() => {
    if (type === "frame") {
      setFrameColor(currentColor);
    } else if (type === "text") {
      setTextColor(currentColor);
    }
    navigation.goBack();
  }, [type, currentColor, setFrameColor, setTextColor, navigation]);

  return (
    <Screen
      headerConfig={{
        type: "curvy",
        curvyHeaderProps: {
          title: t("photoBooth.shared.photoBooth"),
          subTitle: t(
            type === "frame"
              ? "photoBooth.colorPicker.subtitleFrame"
              : "photoBooth.colorPicker.subtitleText"
          ),
          icon: "camera",
          color: colors.white,
          accountButton: false,
          backgroundColor: colors.primary,
          backAction: true
        }
      }}
      contentConfig={{ tabBarPresent: false }}
      nonScrollChildren={
        <View style={styles.container}>
          <View style={styles.colorPickerWrapper}>
            <ColorPicker
              color={color || "#ffffff"}
              onColorChange={onColorChange}
              thumbSize={40}
              sliderSize={40}
              noSnap={false}
              wheelLoadingIndicator={<ActivityIndicator size={40} />}
              sliderHidden={false}
              discrete={false}
              useNativeDriver={false}
              useNativeLayout={false}
              gapSize={15}
              wheelHidden={false}
              swatches={false}
            />
          </View>

          <View style={styles.selectedColorContainer}>
            <Text type="subHeader">
              {t("photoBooth.colorPicker.selectedColor")}
            </Text>

            <View
              style={[
                styles.selectedColorBox,
                {
                  backgroundColor: currentColor
                }
              ]}
            />

            <Button
              text={t("photoBooth.colorPicker.saveColor")}
              onPress={saveColor}
              color={colors.secondary}
              textColor={colors.white}
              leadingIcon="check"
            />
          </View>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  colorPickerWrapper: {
    ...card.small,
    height: 350,
    justifyContent: "center",
    marginHorizontal: 12,
    marginTop: 50,
    padding: 12
  },
  container: {
    gap: 16,
    marginTop: 12,
    paddingHorizontal: 24
  },
  selectedColorBox: {
    ...card.small,
    borderColor: colors.lightGray,
    borderRadius: 12,
    borderWidth: 2,
    height: 40,
    width: "100%"
  },
  selectedColorContainer: {
    gap: 12,
    margin: 12,
    zIndex: 1000
  }
});
