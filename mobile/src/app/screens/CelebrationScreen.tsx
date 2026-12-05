import { useTranslation } from "react-i18next";

import { useEffect, useState } from "react";

import {
  Animated,
  Image,
  Linking,
  Platform,
  StyleSheet,
  View
} from "react-native";

import { RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { useAppDimensions } from "@/app/hooks/useAppDimensions";
import { AppStackParamList } from "@/app/navigation";
import { Button } from "@/design-system/components/buttons/Button";
import { Confetti } from "@/design-system/components/feedback/Confetti";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { haptics } from "@/utils/haptics";

import { AllStackParamList } from "../navigation";

interface CelebrationScreenProps {
  navigation: StackNavigationProp<AllStackParamList>;
  route: RouteProp<AppStackParamList, "Celebration">;
}

export function CelebrationScreen({
  navigation,
  route
}: CelebrationScreenProps) {
  const { t } = useTranslation();
  const type = (route.params as { type: string })?.type || "premium";
  const width = useAppDimensions().screenWidth;
  const [scaleValue] = useState(() => new Animated.Value(0));
  const [fadeValue] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleValue, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true
      }),
      Animated.timing(fadeValue, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true
      })
    ]).start((finished) => {
      if (finished) {
        haptics.success();
      }
    });
  }, [scaleValue, fadeValue]);

  async function handleLeaveReview() {
    if (Platform.OS === "ios") {
      const itunesItemId = 6449842590;

      const canOpen = await Linking.canOpenURL(
        `https://apps.apple.com/app/id${itunesItemId}?action=write-review`
      );

      if (canOpen) {
        Linking.openURL(
          `https://apps.apple.com/app/id${itunesItemId}?action=write-review`
        );
      } else {
        Linking.openURL(`https://apps.apple.com/app/id${itunesItemId}`);
      }
    } else {
      const slug = "com.hostinghappily.app";
      Linking.openURL(
        `https://play.google.com/store/apps/details?id=${slug}&showAllReviews=true`
      );
    }
  }

  return (
    <View style={styles.container}>
      <Confetti autoPlay count={100} originX={0.5} originY={0.8} />

      <Animated.View
        style={[
          styles.contentContainer,
          {
            opacity: fadeValue,
            transform: [{ scale: scaleValue }]
          }
        ]}
      >
        <View style={styles.confettiContainer}>
          <Image
            source={require("@/assets/logos/eventful-confetti.png")}
            style={[
              styles.confettiImage,
              { width: width * 0.6, height: width * 0.6 }
            ]}
            resizeMode="contain"
          />
        </View>

        <Text type="subHeader" color={colors.secondary}>
          {t("app.celebrationScreen.thankYouForSubscribingTo")}
        </Text>
        <Text type="header" color={colors.white}>
          Eventful!
        </Text>
        <Text type="body" color={colors.white}>
          {t(
            type === "photoBooth"
              ? "app.celebrationScreen.welcomePhotoBooth"
              : "app.celebrationScreen.welcomePremium"
          )}
        </Text>
      </Animated.View>

      <View style={styles.buttonContainer}>
        <Button
          text={t("app.celebrationScreen.getStarted")}
          onPress={() => {
            navigation.goBack();
          }}
          color={colors.secondary}
          textColor={colors.white}
          leadingIcon="arrow-right"
        />

        <Button
          text={t("app.celebrationScreen.leaveReview")}
          onPress={handleLeaveReview}
          color={colors.primaryTint}
          textColor={colors.white}
          leadingIcon="star"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  buttonContainer: {
    gap: 12,
    paddingHorizontal: 24,
    width: "100%",
    zIndex: 2
  },
  confettiContainer: {
    borderRadius: 50,
    marginBottom: 20,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12
  },
  confettiImage: {
    borderRadius: 50
  },
  container: {
    alignItems: "center",
    backgroundColor: colors.primary,
    flex: 1,
    justifyContent: "center"
  },
  contentContainer: {
    alignItems: "center",
    gap: 12,
    justifyContent: "center",
    paddingBottom: 20,
    paddingHorizontal: 24
  }
});
