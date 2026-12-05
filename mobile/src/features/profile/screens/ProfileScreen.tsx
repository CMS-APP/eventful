import { useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AllStackParamList, ProfileStackParamList } from "@/app/navigation";
import { Screen } from "@/components/screen/Screen";
import { colors } from "@/design-system/tokens/colors";

import { ProfileInvites } from "../components/ProfileInvites";
import { ProfileTop } from "../components/ProfileTop";

interface ProfileScreenProps {
  navigation: StackNavigationProp<AllStackParamList>;
  route: RouteProp<ProfileStackParamList, "ProfileView">;
}

export function ProfileScreen({ route }: ProfileScreenProps) {
  const { t } = useTranslation();
  const user = route.params?.user;

  if (!user) {
    return <View />;
  }

  return (
    <Screen
      headerConfig={{
        type: "flat",
        flatHeaderProps: {
          title: t("profile.profileScreen.title"),
          dark: true,
          backAction: true
        },
        backgroundColor: colors.primary
      }}
      contentConfig={{
        tabBarPresent: false
      }}
    >
      <View style={styles.container}>
        <ProfileTop user={user} />
        <ProfileInvites user={user} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primary,
    flex: 1
  }
});
