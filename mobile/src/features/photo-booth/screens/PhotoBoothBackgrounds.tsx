import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useEffect, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  TouchableOpacity,
  View
} from "react-native";

import { useNavigation } from "@react-navigation/native";

import { FontAwesome5 } from "@expo/vector-icons";

import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";

import { useAppDimensions } from "@/app/hooks/useAppDimensions";
import type { PhotoBoothStackNavigation } from "@/app/navigation";
import { Screen } from "@/components/screen/Screen";
import { Button } from "@/design-system/components/buttons/Button";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { TAB_BAR_HEIGHT } from "@/features/main/components/TabBar";
import { usePhotoBoothBackground } from "@/features/photo-booth/context/background/PhotoBoothBackgroundContext";
import {
  MAX_BACKGROUNDS,
  type PhotoBoothBackground,
  addBackground,
  getBackgroundUri,
  getBackgrounds
} from "@/services/photo-booth/backgrounds";
import { log } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

import { TemplateButton } from "../components/customise/TemplateButton";
import {
  type CollageSize,
  formatCollageSize,
  getCollageOutputSize
} from "../components/result/collageScale";

const COLUMNS = 3;
const GAP = 10;
const HORIZONTAL_PADDING = 24;
const TILE_HEIGHT = 150;

type BackgroundFit = "match" | "lowRes" | "other";

const FIT_LABELS: Record<
  BackgroundFit,
  { icon?: "check" | "exclamation-circle"; color: string }
> = {
  match: { icon: "check", color: colors.primary },
  lowRes: { icon: "exclamation-circle", color: colors.secondaryDark },
  other: { color: colors.darkGray }
};

function getBackgroundFit(
  background: PhotoBoothBackground,
  required: CollageSize | null
): BackgroundFit {
  if (!required) return "other";
  if (background.width < required.width || background.height < required.height)
    return "lowRes";
  const aspectDifference = Math.abs(
    background.width / background.height - required.width / required.height
  );
  return aspectDifference < 0.01 ? "match" : "other";
}

export function PhotoBoothBackgrounds() {
  const { t } = useTranslation();
  const navigation = useNavigation<PhotoBoothStackNavigation>();
  const insets = useSafeAreaInsets();
  const { screenWidth } = useAppDimensions();

  const tileWidth =
    (screenWidth - HORIZONTAL_PADDING * 2 - GAP * (COLUMNS - 1)) / COLUMNS;

  const {
    collageSize,
    selectedBackground,
    selectPhotoBackground,
    deleteBackground
  } = usePhotoBoothBackground();
  const required = collageSize && getCollageOutputSize(collageSize);
  const [backgrounds, setBackgrounds] = useState<PhotoBoothBackground[]>([]);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const selectedId = pickedId ?? selectedBackground?.id ?? null;
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        setBackgrounds(await getBackgrounds());
      } catch (error) {
        log(`Error loading photo booth backgrounds: ${error}`, "error");
      }
    }
    load();
  }, []);

  async function handleAdd() {
    if (adding) return;
    if (backgrounds.length >= MAX_BACKGROUNDS) {
      showErrorToast(
        t("photoBooth.backgrounds.limitReached", { max: MAX_BACKGROUNDS })
      );
      return;
    }

    try {
      setAdding(true);
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 1
      });
      if (result.canceled || !result.assets[0]) return;

      const { uri, width, height } = result.assets[0];
      const background = await addBackground({ uri, width, height });
      setBackgrounds((previous) => [background, ...previous]);
      setPickedId(background.id);
    } catch (error) {
      log(`Error adding photo booth background: ${error}`, "error");
      showErrorToast(t("photoBooth.backgrounds.addError"));
    } finally {
      setAdding(false);
    }
  }

  async function handleDelete(background: PhotoBoothBackground) {
    try {
      await deleteBackground(background);
      setBackgrounds((previous) =>
        previous.filter((item) => item.id !== background.id)
      );
      setPickedId((previous) => (previous === background.id ? null : previous));
    } catch (error) {
      log(`Error deleting photo booth background: ${error}`, "error");
      showErrorToast(t("photoBooth.backgrounds.deleteError"));
    }
  }

  function handleDeleteAlert(background: PhotoBoothBackground) {
    Alert.alert(
      t("photoBooth.backgrounds.deleteTitle"),
      t("photoBooth.backgrounds.deleteMessage"),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("common.delete"),
          style: "destructive",
          onPress: async () => handleDelete(background)
        }
      ]
    );
  }

  function handleUseBackground() {
    const background = backgrounds.find((item) => item.id === selectedId);
    if (!background) return;
    selectPhotoBackground(background);
    navigation.goBack();
  }

  return (
    <View style={styles.root}>
      <Screen
        contentConfig={{ tabBarPresent: true, paddingBottom: 120 }}
        headerConfig={{
          type: "curvy-v2",
          curvyHeaderProps: {
            title: t("photoBooth.backgrounds.title"),
            subTitle: t("photoBooth.backgrounds.title"),
            icon: "images",
            color: colors.white,
            accountButton: false,
            backgroundColor: colors.primary,
            backAction: true
          }
        }}
      >
        <View style={styles.container}>
          <View style={styles.infoCard}>
            <View style={styles.infoText}>
              <Text type="footnote" color={colors.darkGray}>
                {t("photoBooth.backgrounds.uploadAt")}
              </Text>
              <Text type="body" color={colors.primary} style={styles.sizeValue}>
                {collageSize ? formatCollageSize(collageSize) : "–"}
              </Text>
            </View>
            <TemplateButton />
          </View>

          <Text type="caption" color={colors.darkGray}>
            {t("photoBooth.backgrounds.saved", {
              count: backgrounds.length,
              max: MAX_BACKGROUNDS
            })}
          </Text>

          <View style={styles.grid}>
            <TouchableOpacity
              onPress={handleAdd}
              disabled={adding}
              hitSlop={getHitSlop("xSmall")}
              style={[styles.addTile, { width: tileWidth }]}
            >
              <View style={styles.addIcon}>
                {adding ? (
                  <ActivityIndicator size="small" color={colors.white} />
                ) : (
                  <FontAwesome5 name="plus" size={16} color={colors.white} />
                )}
              </View>
              <Text
                type="footnote"
                color={colors.primary}
                style={styles.addLabel}
              >
                {t("photoBooth.backgrounds.addPhoto")}
              </Text>
            </TouchableOpacity>

            {backgrounds.map((background) => {
              const selected = background.id === selectedId;
              const fit = getBackgroundFit(background, required);
              const label = FIT_LABELS[fit];
              return (
                <View
                  key={background.id}
                  style={[styles.tile, { width: tileWidth }]}
                >
                  <TouchableOpacity
                    onPress={() => setPickedId(background.id)}
                    onLongPress={() => handleDeleteAlert(background)}
                    hitSlop={getHitSlop("xSmall")}
                    style={[styles.tileButton, selected && styles.selectedTile]}
                  >
                    <Image
                      source={{ uri: getBackgroundUri(background) }}
                      contentFit="cover"
                      style={[styles.image, selected && styles.selectedImage]}
                    />
                    {selected && (
                      <View style={styles.checkBadge}>
                        <FontAwesome5
                          name="check"
                          size={11}
                          color={colors.primaryDark}
                        />
                      </View>
                    )}
                    {fit === "lowRes" && (
                      <View style={styles.lowResBadge}>
                        <Text
                          type="footnote"
                          color={colors.primaryDark}
                          style={styles.lowResText}
                        >
                          {t("photoBooth.backgrounds.lowRes")}
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                  <View style={styles.sizeRow}>
                    {label.icon && (
                      <FontAwesome5
                        name={label.icon}
                        size={9}
                        color={label.color}
                      />
                    )}
                    <Text
                      type="footnote"
                      color={label.color}
                      style={styles.sizeText}
                    >
                      {`${background.width} × ${background.height}`}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </Screen>

      <View
        style={[styles.footer, { bottom: TAB_BAR_HEIGHT + insets.bottom + 16 }]}
        pointerEvents="box-none"
      >
        <Button
          text={t("photoBooth.backgrounds.useBackground")}
          onPress={handleUseBackground}
          color={colors.primary}
          textColor={colors.white}
          size="small"
          disabled={!selectedId}
          fullWidth
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  addIcon: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 20,
    height: 40,
    justifyContent: "center",
    width: 40
  },
  addLabel: {
    fontFamily: "poppinsMedium",
    fontSize: 9
  },
  addTile: {
    alignItems: "center",
    backgroundColor: colors.lightGray,
    borderColor: colors.primaryTint2,
    borderRadius: 16,
    borderStyle: "dashed",
    borderWidth: 2,
    gap: 10,
    height: TILE_HEIGHT,
    justifyContent: "center"
  },
  checkBadge: {
    alignItems: "center",
    backgroundColor: colors.secondary,
    borderRadius: 12,
    height: 24,
    justifyContent: "center",
    position: "absolute",
    right: 8,
    top: 8,
    width: 24
  },
  container: {
    gap: 14,
    marginTop: 24,
    paddingHorizontal: HORIZONTAL_PADDING
  },
  footer: {
    left: HORIZONTAL_PADDING,
    position: "absolute",
    right: HORIZONTAL_PADDING
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GAP,
    rowGap: 12
  },
  image: {
    borderRadius: 16,
    flex: 1
  },
  infoCard: {
    alignItems: "center",
    backgroundColor: colors.lightGray,
    borderRadius: 16,
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 8
  },
  infoText: {
    flexShrink: 1,
    gap: 2
  },
  lowResBadge: {
    backgroundColor: colors.secondary,
    borderRadius: 10,
    bottom: 8,
    left: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    position: "absolute"
  },
  lowResText: {
    fontFamily: "poppinsMedium"
  },
  root: {
    flex: 1
  },
  selectedImage: {
    borderRadius: 11
  },
  selectedTile: {
    borderColor: colors.secondary,
    borderWidth: 3,
    padding: 3
  },
  sizeRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
    height: 14,
    justifyContent: "center"
  },
  sizeText: {
    fontSize: 9,
    letterSpacing: 0.5
  },
  sizeValue: {
    fontFamily: "poppinsMedium",
    fontSize: 13,
    letterSpacing: 0,
    textTransform: "none"
  },
  tile: {
    gap: 6
  },
  tileButton: {
    borderRadius: 16,
    height: TILE_HEIGHT
  }
});
