import { useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";

import { LoadingIndicator } from "./LoadingIndicator";

interface LoadingProgressIndicatorProps {
  progress?: number;
  currentStep?: string;
  totalSteps?: number;
}

export function LoadingProgressIndicator({
  progress = 0,
  currentStep = "",
  totalSteps = 0
}: LoadingProgressIndicatorProps) {
  const { t, i18n } = useTranslation();
  const progressPercentage = Math.min(progress / totalSteps, 1);
  const percentFormatter = new Intl.NumberFormat(i18n.language, {
    style: "percent",
    maximumFractionDigits: 0
  });

  return (
    <View style={styles.container}>
      <LoadingIndicator />
      <View style={styles.progressContainer}>
        {progress > 0 && (
          <>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${progressPercentage * 100}%` }
                ]}
              />
            </View>
            <Text type="body" color="white" style={styles.progressText}>
              {percentFormatter.format(progressPercentage)}
            </Text>
          </>
        )}
      </View>

      <View style={styles.stepContainer}>
        {currentStep && progress > 0 && (
          <Text type="body" color="white">
            {t(currentStep)}
          </Text>
        )}

        {totalSteps > 0 && progress > 0 && (
          <Text type="body" color="white">
            {t("app.loadingProgress.stepOfTotal", {
              current: progress,
              total: totalSteps
            })}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 12,
    justifyContent: "center",
    padding: 24
  },
  progressBar: {
    backgroundColor: colors.white + "40",
    borderRadius: 4,
    height: 8,
    marginBottom: 12,
    overflow: "hidden"
  },
  progressContainer: {
    height: 50,
    marginVertical: 24,
    width: 300
  },
  progressFill: {
    backgroundColor: colors.white,
    borderRadius: 4,
    height: "100%"
  },
  progressText: {
    textAlign: "center"
  },
  stepContainer: {
    alignItems: "center"
  }
});
