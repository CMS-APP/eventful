import React from "react";

import { StyleSheet, View } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { Button } from "@/design-system/components/buttons/Button";
import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import i18n from "@/locale/i18n";

interface ErrorFallbackProps {
  error: Error;
  resetError: () => void;
}

export function ErrorFallback({ error, resetError }: ErrorFallbackProps) {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <FontAwesome5 name="exclamation-circle" size={64} color={colors.red} />
        <Text type="header" color={colors.red} style={styles.title}>
          {i18n.t("common.somethingWentWrong")}
        </Text>
        <Text type="subHeader" color={colors.darkGray} style={styles.message}>
          {i18n.t("app.errorFallback.message")}
        </Text>
        {__DEV__ && error && (
          <View style={styles.errorDetails}>
            <Text type="body" color={colors.darkGray} center>
              Error Details (Development Only):
            </Text>
            <Text type="body" color={colors.red} center>
              {error.message}
            </Text>
            {error.stack && (
              <Text type="footnote" color={colors.gray} center>
                {error.stack}
              </Text>
            )}
          </View>
        )}
        <View style={styles.buttonContainer}>
          <Button
            text={i18n.t("app.errorFallback.restartApp")}
            color={colors.primary}
            textColor={colors.white}
            onPress={resetError}
            leadingIcon="redo"
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  buttonContainer: {
    marginTop: 24,
    width: "100%"
  },
  container: {
    alignItems: "center",
    backgroundColor: colors.white,
    flex: 1,
    justifyContent: "center",
    padding: 24
  },
  content: {
    alignItems: "center",
    maxWidth: 400,
    width: "100%"
  },
  errorDetails: {
    ...card.small,
    marginBottom: 32,
    marginTop: 24,
    maxHeight: 300,
    padding: 16,
    width: "100%"
  },
  message: {
    color: colors.darkGray,
    marginBottom: 24,
    paddingHorizontal: 24,
    textAlign: "center"
  },
  title: {
    color: colors.primary,
    marginBottom: 16,
    marginTop: 24
  }
});
