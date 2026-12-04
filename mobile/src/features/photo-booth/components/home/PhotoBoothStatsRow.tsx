import { useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { PhotoBoothStatTile } from "./PhotoBoothStatTile";

interface PhotoBoothStatsRowProps {
  photosTaken: number;
  inTheCloud: number;
  events: number;
}

export function PhotoBoothStatsRow({
  photosTaken,
  inTheCloud,
  events
}: PhotoBoothStatsRowProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <PhotoBoothStatTile
        value={photosTaken}
        label={t("photoBooth.statsRow.photosTaken")}
      />
      <PhotoBoothStatTile
        value={inTheCloud}
        label={t("photoBooth.statsRow.uploaded")}
      />
      <PhotoBoothStatTile
        value={events}
        label={t("photoBooth.statsRow.events", { count: events })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 12
  }
});
