import { useTranslation } from "react-i18next";
import { ActivityIndicator } from "react-native-paper";
import { useSelector } from "react-redux";

import { Image, StyleSheet, TouchableOpacity, View } from "react-native";

import { useNavigation } from "@react-navigation/native";

import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { useAccountProfilePicture } from "@/features/account/useAccountProfilePicture";
import { UserState } from "@/store/UserSlice";
import { haptics } from "@/utils/haptics";
import { logError } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";
import { getInitials } from "@/utils/validation";

export function AccountButton() {
  const { t } = useTranslation();
  const navigation = useNavigation();

  const name = useSelector((state: UserState) => state.name);
  const firstName = useSelector((state: UserState) => state.firstName);
  const lastName = useSelector((state: UserState) => state.lastName);
  const { image, loading } = useAccountProfilePicture();

  function handlePress() {
    navigation.navigate("Account" as never);
    haptics.soft();
  }

  return (
    <TouchableOpacity onPress={handlePress} hitSlop={getHitSlop("medium")}>
      <View style={styles.buttonContainer}>
        <View style={styles.button}>
          {loading ? (
            <ActivityIndicator size="small" color={colors.secondary} />
          ) : (
            <>
              {image && !loading ? (
                <Image
                  source={{ uri: image }}
                  style={styles.image}
                  onError={() => {
                    logError("Error Loading Photo");
                    showErrorToast(
                      t("account.accountPicture.errorLoadingPhoto")
                    );
                  }}
                />
              ) : (
                <View style={styles.textBackground}>
                  <Text type="subHeader" color={colors.primary}>
                    {getInitials(firstName, lastName, name)}
                  </Text>
                </View>
              )}
            </>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    ...card.small,
    alignItems: "center",
    borderRadius: 25,
    height: 50,
    justifyContent: "center",
    overflow: "hidden",
    width: 50
  },
  buttonContainer: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    justifyContent: "center"
  },
  image: {
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: colors.white,
    borderColor: colors.white,
    height: 50,
    justifyContent: "center",
    width: 50
  },
  textBackground: {
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 25,
    height: 50,
    justifyContent: "center",
    width: 50
  }
});
