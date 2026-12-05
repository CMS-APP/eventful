import { Trans, useTranslation } from "react-i18next";

import { useCallback, useState } from "react";

import { Alert, StyleSheet, View } from "react-native";

import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AuthStackParamList } from "@/app/navigation";
import { Button } from "@/design-system/components/buttons/Button";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { handleSignUp } from "@/services/firebase/auth";
import { sendVerificationEmail } from "@/services/firebase/backend";
import { log } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";
import { emailValid, passwordValid } from "@/utils/validation";

import { AuthCheckbox } from "../components/AuthCheckbox";
import { AuthInput } from "../components/AuthInput";
import { AuthLayout } from "../components/AuthLayout";
import { AuthSwitchLink } from "../components/AuthSwitchLink";
import { PasswordStrengthMeter } from "../components/PasswordStrengthMeter";
import { SocialLogins } from "../components/SocialLogins";
import { PRIVACY_URL, TERMS_URL } from "../legalLinks";

interface SignUpErrors {
  email?: string;
}

type SignUpScreenProps = NativeStackScreenProps<AuthStackParamList, "SignUp">;

export function SignUpScreen({ navigation }: SignUpScreenProps) {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<SignUpErrors>({});
  const [isSigningUp, setIsSigningUp] = useState(false);

  const handleSignIn = useCallback(() => {
    navigation.replace("SignIn", {});
  }, [navigation]);

  const openWebView = useCallback(
    (title: string, uri: string) => {
      navigation.getParent()?.navigate("WebView", { title, uri });
    },
    [navigation]
  );

  const canCreateAccount = passwordValid(password) && acceptedTerms;

  const signUp = useCallback(async () => {
    if (!canCreateAccount) {
      return;
    }

    const trimmedEmail = email.trim();

    if (!emailValid(trimmedEmail)) {
      setErrors({ email: t("auth.shared.enterValidEmail") });
      return;
    }

    setErrors({});
    setIsSigningUp(true);
    try {
      const user = await handleSignUp(trimmedEmail, password);
      if (typeof user === "string") {
        setErrors({ email: user });
        return;
      }

      let verificationSent = false;
      try {
        const response = await sendVerificationEmail(user);
        verificationSent = response.ok;
        if (!response.ok) {
          log(
            `Verification email failed after sign up (${response.status})`,
            "error"
          );
        }
      } catch (error) {
        log(
          `Error sending verification email after sign up: ${error}`,
          "error"
        );
      }

      if (verificationSent) {
        Alert.alert(
          t("auth.signUp.accountCreatedTitle"),
          t("auth.signUp.accountCreatedCheckEmail")
        );
      } else {
        Alert.alert(
          t("auth.signUp.accountCreatedTitle"),
          t("auth.signUp.accountCreatedEmailFailed")
        );
      }

      navigation.replace("SignIn", { email: trimmedEmail, password });
    } catch (error) {
      log(`Error Signing Up: ${error}`, "error");
      showErrorToast(t("auth.signUp.errorSigningUp"));
      Alert.alert(t("common.error"), t("auth.shared.unexpectedError"));
    } finally {
      setIsSigningUp(false);
    }
  }, [canCreateAccount, email, password, navigation, t]);

  return (
    <AuthLayout
      title={t("auth.signUp.title")}
      subtitle={t("auth.shared.tagline")}
      footer={
        <AuthSwitchLink
          prompt={t("auth.signUp.alreadyHaveAccount")}
          action={t("auth.signUp.signIn")}
          onPress={handleSignIn}
        />
      }
    >
      <SocialLogins />

      <AuthInput
        label={t("auth.shared.emailLabel")}
        placeholder={t("auth.shared.emailPlaceholder")}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        error={errors.email}
      />

      <View>
        <AuthInput
          label={t("auth.shared.passwordLabel")}
          placeholder={t("auth.signUp.passwordPlaceholder")}
          value={password}
          onChangeText={setPassword}
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          secure
        />
        <PasswordStrengthMeter password={password} />
      </View>

      <AuthCheckbox
        checked={acceptedTerms}
        onChange={() => setAcceptedTerms(!acceptedTerms)}
      >
        <Text type="caption" color={colors.darkGray}>
          <Trans
            i18nKey="auth.signUp.agreeToTerms"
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
      </AuthCheckbox>

      <Button
        text={t("auth.signUp.createAccountButton")}
        onPress={signUp}
        color={colors.primary}
        textColor={colors.white}
        loading={isSigningUp}
        disabled={isSigningUp || !canCreateAccount}
      />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  link: {
    textDecorationLine: "underline"
  }
});
