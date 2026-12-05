import { useTranslation } from "react-i18next";

import { useEffect, useState } from "react";

import { StyleSheet, View } from "react-native";

import { SwitchButton } from "@/design-system/components/buttons/SwitchButton";
import { SwitchButtonGroup } from "@/design-system/components/buttons/SwitchButtonGroup";
import { Input } from "@/design-system/components/inputs/Input";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { usePhotoBoothSettings } from "@/features/photo-booth/context/settings/PhotoBoothSettingsContext";
import { trackPhotoBoothCustomised } from "@/services/analytics/events";

export function SettingsTab() {
  const { t } = useTranslation();
  const {
    autoSave,
    setAutoSave,
    saveIndividualPhotos,
    setSaveIndividualPhotos,
    flipPhotosHorizontally,
    setFlipPhotosHorizontally,
    flash,
    setFlash,
    timerDuration,
    setTimerDuration,
    photoPromptsEnabled,
    canChangeCollage,
    setCanChangeCollage,
    canRetakePhoto,
    setCanRetakePhoto,
    setPhotoPromptsEnabled
  } = usePhotoBoothSettings();

  const [timerDurationLocal, setTimerDurationLocal] = useState<string>(
    timerDuration.toString()
  );

  function handleAutoSaveChange() {
    setAutoSave(!autoSave);
  }

  function handleSaveIndividualPhotosChange() {
    setSaveIndividualPhotos(!saveIndividualPhotos);
  }

  function handleFlipPhotosHorizontallyChange() {
    setFlipPhotosHorizontally(!flipPhotosHorizontally);
  }

  function handleFlashChange() {
    setFlash(!flash);
  }

  function handleCanChangeCollageChange() {
    setCanChangeCollage(!canChangeCollage);
    trackPhotoBoothCustomised("collage");
  }

  function handleCanRetakePhotoChange() {
    setCanRetakePhoto(!canRetakePhoto);
  }

  function handlePhotoPromptsEnabledChange() {
    setPhotoPromptsEnabled(!photoPromptsEnabled);
  }

  useEffect(() => {
    const newDuration = parseInt(timerDurationLocal);
    if (
      timerDurationLocal !== timerDuration.toString() &&
      !isNaN(newDuration) &&
      newDuration >= 1
    ) {
      setTimerDuration(newDuration);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timerDurationLocal]);

  return (
    <View style={styles.container}>
      <Text type="subHeader">{t("common.settings")}</Text>

      <Input
        placeholder={t("photoBooth.settingsTab.timerDurationPlaceholder")}
        value={timerDurationLocal.toString()}
        onChangeText={(text) => setTimerDurationLocal(text)}
        keyboardType="number-pad"
        backgroundColor={colors.white}
        textColor={colors.black}
      />

      <SwitchButtonGroup>
        <SwitchButton
          icon="save"
          title={t("photoBooth.settingsTab.autoSave")}
          subtitle={t("photoBooth.settingsTab.autoSaveSubtitle")}
          value={autoSave}
          onChange={handleAutoSaveChange}
        />
        <SwitchButton
          icon="images"
          title={t("photoBooth.settingsTab.saveIndividualPhotos")}
          subtitle={t("photoBooth.settingsTab.saveIndividualPhotosSubtitle")}
          value={saveIndividualPhotos}
          onChange={handleSaveIndividualPhotosChange}
        />
        <SwitchButton
          icon="arrows-alt-h"
          title={t("photoBooth.settingsTab.flipPhotos")}
          subtitle={t("photoBooth.settingsTab.flipPhotosSubtitle")}
          value={flipPhotosHorizontally}
          onChange={handleFlipPhotosHorizontallyChange}
        />
        <SwitchButton
          icon="bolt"
          title={t("photoBooth.settingsTab.flash")}
          subtitle={t("photoBooth.settingsTab.flashSubtitle")}
          value={flash}
          onChange={handleFlashChange}
        />
        <SwitchButton
          icon="comment-dots"
          title={t("photoBooth.settingsTab.photoPrompts")}
          subtitle={t("photoBooth.settingsTab.photoPromptsSubtitle")}
          value={photoPromptsEnabled}
          onChange={handlePhotoPromptsEnabledChange}
        />
        <SwitchButton
          icon="th-large"
          title={t("photoBooth.settingsTab.layoutChange")}
          subtitle={t("photoBooth.settingsTab.layoutChangeSubtitle")}
          value={canChangeCollage}
          onChange={handleCanChangeCollageChange}
        />
        <SwitchButton
          icon="redo"
          title={t("photoBooth.settingsTab.retakePhotos")}
          subtitle={t("photoBooth.settingsTab.retakePhotosSubtitle")}
          value={canRetakePhoto}
          onChange={handleCanRetakePhotoChange}
        />
      </SwitchButtonGroup>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    marginTop: 24,
    paddingHorizontal: 24
  }
});
