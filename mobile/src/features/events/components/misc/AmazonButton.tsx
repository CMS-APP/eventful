import { useTranslation } from "react-i18next";

import {
  Image,
  Linking,
  StyleSheet,
  TouchableOpacity,
  View
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { FontAwesome5, FontAwesome6 } from "@expo/vector-icons";

import { AppStackParamList } from "@/app/navigation";
import { Tooltip } from "@/design-system/components/overlays/Tooltip";
import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { padding } from "@/design-system/tokens/padding";
import { trackEventAmazonLinkOpened } from "@/services/analytics/events";
import { haptics } from "@/utils/haptics";
import { logError } from "@/utils/logging";

const AMAZON_LABEL_KEYS = {
  Food: {
    shop: "events.amazonButton.shopFood",
    search: "events.amazonButton.searchFood"
  },
  Drink: {
    shop: "events.amazonButton.shopDrink",
    search: "events.amazonButton.searchDrink"
  },
  Decor: {
    shop: "events.amazonButton.shopDecor",
    search: "events.amazonButton.searchDecor"
  }
};

interface AmazonButtonProps {
  type: "Food" | "Drink" | "Decor";
}

export function AmazonButton({ type }: AmazonButtonProps) {
  const { t } = useTranslation();
  const navigation = useNavigation() as StackNavigationProp<AppStackParamList>;
  const links = {
    Food: "https://link.amazon/B0ddzQA5w",
    Drink: "https://link.amazon/B0iDgnO20",
    Decor: "https://link.amazon/B0dyaL5oD"
  };

  const handlePress = async () => {
    haptics.soft();
    trackEventAmazonLinkOpened();
    const link = links[type];
    try {
      await Linking.openURL(link);
    } catch (error) {
      logError("Error opening Amazon link", error);
      navigation.navigate("WebView", { title: "Amazon", uri: link });
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      hitSlop={getHitSlop("large")}
      activeOpacity={0.7}
    >
      <View style={styles.buttonContainer}>
        <Image
          source={require("@/assets/logos/amazon-logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <View style={styles.textContainer}>
          <View style={styles.titleRow}>
            <Text
              type="subHeader"
              color={colors.black}
              style={styles.title}
              numberOfLines={1}
            >
              {t(AMAZON_LABEL_KEYS[type].shop)}
            </Text>
          </View>
          <Text type="caption" color={colors.gray} style={styles.subtitle}>
            {t(AMAZON_LABEL_KEYS[type].search)}
          </Text>
        </View>
        <Tooltip text={t("events.amazonButton.commissionTooltip")}>
          <FontAwesome6 name="circle-info" size={14} color={colors.gray} />
        </Tooltip>
        <FontAwesome5 name="chevron-right" size={14} color={colors.gray} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  buttonContainer: {
    ...card.medium,
    ...padding.mediumWidget,
    alignItems: "center",
    flexDirection: "row",
    gap: 12
  },
  logo: {
    height: 24,
    width: 24
  },
  subtitle: {
    letterSpacing: 0
  },
  textContainer: {
    flex: 1
  },
  title: {
    flexShrink: 1,
    textAlign: "left"
  },
  titleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8
  }
});
