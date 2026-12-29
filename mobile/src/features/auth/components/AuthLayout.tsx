import { useSafeAreaInsets } from "react-native-safe-area-context";

import { type ReactNode } from "react";

import {
  Image,
  ImageBackground,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View
} from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { radius } from "@/design-system/tokens/radius";
import { shadows } from "@/design-system/tokens/shadows";

const HERO_HEIGHT = 300;
const PANEL_OVERLAP = 40;

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthLayout({
  title,
  subtitle,
  onBack,
  children,
  footer
}: AuthLayoutProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require("@/assets/backgrounds/welcome-background.png")}
        resizeMode="cover"
        style={styles.hero}
      >
        <View style={styles.overlay} />

        {onBack && (
          <TouchableOpacity
            onPress={onBack}
            hitSlop={getHitSlop("medium")}
            style={[styles.backButton, { top: insets.top + 6 }]}
          >
            <FontAwesome5 name="arrow-left" size={22} color={colors.white} />
          </TouchableOpacity>
        )}

        <View style={styles.heroContent}>
          <Image
            source={require("@/assets/logos/eventful-logo.png")}
            style={styles.logo}
          />
          <Text
            type="title"
            color={colors.white}
            center
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.6}
          >
            {title}
          </Text>
          {!!subtitle && (
            <Text type="body" color={colors.white} center>
              {subtitle}
            </Text>
          )}
        </View>
      </ImageBackground>

      <View style={styles.panel}>
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: 40 + (footer ? 0 : insets.bottom) }
          ]}
          automaticallyAdjustKeyboardInsets
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>

        {footer && (
          <View style={[styles.footer, { paddingBottom: 16 + insets.bottom }]}>
            {footer}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backButton: {
    alignItems: "center",
    height: 44,
    justifyContent: "center",
    left: 12,
    position: "absolute",
    width: 44
  },
  container: {
    backgroundColor: colors.primary,
    flex: 1
  },
  content: {
    gap: 16,
    paddingHorizontal: 24,
    paddingTop: 32
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 12
  },
  hero: {
    height: HERO_HEIGHT
  },
  heroContent: {
    alignItems: "center",
    bottom: PANEL_OVERLAP + 24,
    gap: 10,
    left: 24,
    position: "absolute",
    right: 24
  },
  logo: {
    borderRadius: radius.medium,
    ...shadows.small,
    height: 64,
    width: 64
  },
  overlay: {
    backgroundColor: colors.blackTransparent,
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0
  },
  panel: {
    backgroundColor: colors.white,
    borderTopLeftRadius: PANEL_OVERLAP,
    flex: 1,
    marginTop: -PANEL_OVERLAP,
    overflow: "hidden"
  }
});
