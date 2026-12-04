import { Trans, useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { AuthStackParamList } from "@/app/navigation";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";

import { PRIVACY_URL, TERMS_URL } from "../legalLinks";
import { AppleLogin } from "./AppleLogin";
import { AuthDivider } from "./AuthDivider";
import { GoogleLogin } from "./GoogleLogin";

export function SocialLogins() {
  const { t } = useTranslation();
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthStackParamList>>();

  function openWebView(title: string, uri: string) {
    navigation.getParent()?.navigate("WebView", { title, uri });
  }

  return (
    <>
      <View style={styles.buttons}>
        <AppleLogin />
        <GoogleLogin />
        <Text type="caption" color={colors.darkGray} center>
          <Trans
            i18nKey="auth.socialLogins.agreeToTerms"
            components={{
              termsLink: (
                <Text
                  type="caption"
                  color={colors.primary}
                  style={styles.link}
                  onPress={() =>
                    openWebView(t("auth.legal.termsOfService"), TERMS_URL)
                  }
                >
                  {null}
                </Text>
              ),
              privacyLink: (
                <Text
                  type="caption"
                  color={colors.primary}
                  style={styles.link}
                  onPress={() =>
                    openWebView(t("auth.legal.privacyPolicy"), PRIVACY_URL)
                  }
                >
                  {null}
                </Text>
              )
            }}
          />
        </Text>
      </View>
      <AuthDivider label={t("auth.socialLogins.orWithEmail")} />
    </>
  );
}

const styles = StyleSheet.create({
  buttons: {
    gap: 10
  },
  link: {
    textDecorationLine: "underline"
  }
});
