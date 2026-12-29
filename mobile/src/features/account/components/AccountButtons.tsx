import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";

import { useState } from "react";

import {
  ActivityIndicator,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View
} from "react-native";

import { CommonActions, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { FontAwesome5 } from "@expo/vector-icons";

import { AllStackParamList, navigationRef } from "@/app/navigation";
import { Divider } from "@/design-system/components/layout/Divider";
import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { handleSignOut } from "@/services/firebase/auth";
import { UserState, clearStorage } from "@/store/UserSlice";
import { showOptionsAlert } from "@/utils/alertModal";
import { haptics } from "@/utils/haptics";
import { logError } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

export function AccountButtons() {
  const { t } = useTranslation();
  const [signingOut, setSigningOut] = useState(false);
  const dispatch = useDispatch();
  const navigation = useNavigation<StackNavigationProp<AllStackParamList>>();
  const premium = useSelector((state: UserState) => state.premium);
  const photoBooth = useSelector((state: UserState) => state.photoBooth);
  const planName = t(
    photoBooth
      ? "paywall.plans.photoBooth"
      : premium
        ? "paywall.plans.premium"
        : "paywall.plans.free"
  );

  async function signOut() {
    try {
      setSigningOut(true);
      await handleSignOut();
      signOutNavigation();
    } catch (error) {
      logError("Error Signing Out", error);
      showErrorToast(t("account.accountButtons.errorSigningOut"));
    } finally {
      setSigningOut(false);
    }
  }

  function signOutAlert() {
    showOptionsAlert(
      t("account.accountButtons.signOut"),
      t("account.accountButtons.signOutConfirm"),
      [
        {
          text: t("common.yes"),
          style: "destructive",
          onPress: signOut
        },
        {
          text: t("common.cancel"),
          style: "cancel"
        }
      ]
    );
  }

  function signOutNavigation() {
    StatusBar.setBarStyle("light-content");
    navigation.navigate("LoadingScreen" as never);

    setTimeout(() => {
      navigationRef.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: "Auth" }]
        })
      );
      dispatch(clearStorage());
    }, 1000);
  }

  return (
    <>
      <View style={styles.card}>
        <AccountRow
          icon="gift"
          iconColor={colors.secondaryDark}
          tint={colors.secondary + "33"}
          title={t("account.accountButtons.subscriptions")}
          subtitle={planName}
          onPress={() => navigation.navigate("Paywall" as never)}
          divider
        />
        <AccountRow
          icon="cog"
          iconColor={colors.primary}
          tint={colors.primaryTint + "33"}
          title={t("common.settings")}
          subtitle={t("account.accountButtons.settingsSubtitle")}
          onPress={() => navigation.navigate("Settings" as never)}
        />
      </View>

      <View style={styles.card}>
        <AccountRow
          icon="sign-out-alt"
          iconColor={colors.red}
          tint={colors.red + "14"}
          title={t("account.accountButtons.signOut")}
          destructive
          onPress={signOutAlert}
          loading={signingOut}
        />
      </View>
    </>
  );
}

type AccountRowProps = {
  icon: keyof typeof FontAwesome5.glyphMap;
  iconColor: string;
  tint: string;
  title: string;
  destructive?: boolean;
  subtitle?: string;
  onPress: () => void;
  divider?: boolean;
  loading?: boolean;
};

function AccountRow({
  icon,
  iconColor,
  tint,
  title,
  destructive,
  subtitle,
  onPress,
  divider,
  loading
}: AccountRowProps) {
  return (
    <>
      <TouchableOpacity
        onPress={() => {
          haptics.soft();
          onPress();
        }}
        disabled={loading}
        style={styles.row}
      >
        <View style={[styles.iconTile, { backgroundColor: tint }]}>
          {loading ? (
            <ActivityIndicator size="small" color={iconColor} />
          ) : (
            <FontAwesome5 name={icon} size={16} color={iconColor} />
          )}
        </View>
        <View style={styles.rowText}>
          <Text
            type="body"
            color={destructive ? colors.red : colors.black}
            style={styles.rowTitle}
          >
            {title}
          </Text>
          {subtitle && (
            <Text type="footnote" color={colors.primaryTint3}>
              {subtitle}
            </Text>
          )}
        </View>
        {!destructive && (
          <FontAwesome5 name="chevron-right" size={12} color={colors.gray} />
        )}
      </TouchableOpacity>
      {divider && <Divider />}
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    ...card.medium,
    paddingHorizontal: 16
  },
  iconTile: {
    alignItems: "center",
    borderRadius: 12,
    height: 40,
    justifyContent: "center",
    width: 40
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 14,
    minHeight: 64
  },
  rowText: {
    flex: 1,
    gap: 2
  },
  rowTitle: {
    fontFamily: "poppinsMedium"
  }
});
