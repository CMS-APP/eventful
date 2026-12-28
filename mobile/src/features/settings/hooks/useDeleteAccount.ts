import {
  AppleAuthProvider,
  EmailAuthProvider,
  FirebaseAuthTypes,
  GoogleAuthProvider,
  deleteUser,
  getAuth,
  reauthenticateWithCredential
} from "@react-native-firebase/auth";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { useDispatch, useSelector } from "react-redux";

import { useCallback, useState } from "react";

import { Alert, Platform, StatusBar } from "react-native";

import { CommonActions, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { storeSignOut } from "@/app/init/store";
import { AllStackParamList, navigationRef } from "@/app/navigation";
import {
  getAppleCredentialForReauthentication,
  revokeSignInWithAppleToken
} from "@/features/settings/utils/apple";
import i18n from "@/locale/i18n";
import { trackAuthAccountDeleted } from "@/services/analytics/events";
import { deleteUserData } from "@/services/firebase/user";
import { removeAllData } from "@/services/local/async";
import { UserState, clearStorage } from "@/store/UserSlice";
import { showOptionsAlert } from "@/utils/alertModal";
import { log } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

type ReauthMethod = "google" | "apple" | "password";

const REAUTH_METHOD_LABEL: Record<"google" | "apple", string> = {
  google: "Google",
  apple: "Apple"
};

export function useDeleteAccount() {
  const userId = useSelector((state: UserState) => state.uid);
  const navigation = useNavigation<StackNavigationProp<AllStackParamList>>();
  const dispatch = useDispatch();

  const [presentPasswordModal, setPresentPasswordModal] = useState(false);
  const [inputText, setInputText] = useState("");
  const [deleting, setDeleting] = useState(false);

  const deleteAllUserData = useCallback(async () => {
    await deleteUserData(userId);
  }, [userId]);

  const signOutNavigation = useCallback(() => {
    StatusBar.setBarStyle("light-content");
    navigation.goBack();
    navigation.navigate("LoadingScreen" as never);

    setTimeout(() => {
      navigationRef.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: "Auth" }]
        })
      );
      dispatch(clearStorage());
    }, 500);
  }, [dispatch, navigation]);

  const finalizeAccountDeletion = useCallback(
    async (user: FirebaseAuthTypes.User, appleAuthorizationCode?: string) => {
      await removeAllData();
      await deleteAllUserData();

      if (
        user.providerData?.some(
          (provider) => provider.providerId === "google.com"
        )
      ) {
        await GoogleSignin.signOut();
      }

      if (
        Platform.OS === "ios" &&
        user.providerData?.some(
          (provider) => provider.providerId === "apple.com"
        ) &&
        appleAuthorizationCode
      ) {
        try {
          await revokeSignInWithAppleToken(appleAuthorizationCode);
        } catch (error) {
          log(
            `Error revoking Apple token (continuing anyway): ${error}`,
            "warn"
          );
        }
      }

      await deleteUser(user);
      await storeSignOut();
      trackAuthAccountDeleted();
      signOutNavigation();

      Alert.alert(
        i18n.t("settings.deleteAccount.goodbyeTitle"),
        i18n.t("settings.deleteAccount.goodbyeMessage")
      );
    },
    [deleteAllUserData, signOutNavigation]
  );

  const reauthAndDelete = useCallback(
    async (method: "google" | "apple") => {
      try {
        setDeleting(true);
        const auth = getAuth();
        const user = auth.currentUser;
        if (!user) {
          return;
        }

        if (method === "google") {
          await GoogleSignin.hasPlayServices();
          const signInResult = await GoogleSignin.signIn();
          const idToken = signInResult.data?.idToken;
          if (!idToken) {
            throw new Error("No ID token found");
          }
          await reauthenticateWithCredential(
            user,
            GoogleAuthProvider.credential(idToken)
          );
          await finalizeAccountDeletion(user);
        } else {
          const { identityToken, nonce, authorizationCode } =
            await getAppleCredentialForReauthentication();
          await reauthenticateWithCredential(
            user,
            AppleAuthProvider.credential(identityToken, nonce)
          );
          await finalizeAccountDeletion(user, authorizationCode ?? undefined);
        }
      } catch (error) {
        log(`Error Deleting Account (${method}): ${error}`, "error");
        showErrorToast(i18n.t("settings.deleteAccount.errorDeletingAccount"));
      } finally {
        setDeleting(false);
      }
    },
    [finalizeAccountDeletion]
  );

  const handleDeleteAccount = useCallback(() => {
    const auth = getAuth();
    const user = auth.currentUser;
    if (!user) {
      return;
    }

    const providerIds = user.providerData.map(
      (provider) => provider.providerId
    );

    const method: ReauthMethod | null = providerIds.includes("google.com")
      ? "google"
      : Platform.OS === "ios" && providerIds.includes("apple.com")
        ? "apple"
        : providerIds.includes("password")
          ? "password"
          : null;

    if (!method) {
      Alert.alert(
        i18n.t("settings.deleteAccount.unableToDeleteTitle"),
        i18n.t("settings.deleteAccount.unableToDeleteMessage")
      );
      return;
    }

    if (method === "password") {
      setPresentPasswordModal(true);
      return;
    }

    showOptionsAlert(
      i18n.t("settings.dataSettings.deleteAccount"),
      i18n.t("settings.deleteAccount.reauthMessage", {
        provider: REAUTH_METHOD_LABEL[method]
      }),
      [
        { text: i18n.t("common.cancel"), style: "cancel" },
        {
          text: i18n.t("common.continue"),
          onPress: () => void reauthAndDelete(method)
        }
      ]
    );
  }, [reauthAndDelete]);

  const deleteAccount = useCallback(async () => {
    try {
      setDeleting(true);
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) {
        return;
      }

      const credential = EmailAuthProvider.credential(
        user.email as string,
        inputText
      );
      await reauthenticateWithCredential(user, credential);
      await finalizeAccountDeletion(user);
    } catch (error) {
      if (
        (error as any).code === "auth/wrong-password" ||
        (error as any).code === "auth/invalid-credential"
      ) {
        Alert.alert(
          i18n.t("common.error"),
          i18n.t("settings.deleteAccount.incorrectPassword")
        );
      } else {
        log(`Error Deleting Account (password): ${error}`, "error");
        showErrorToast(i18n.t("settings.deleteAccount.errorDeletingAccount"));
      }
    } finally {
      setDeleting(false);
    }
  }, [finalizeAccountDeletion, inputText]);

  return {
    handleDeleteAccount,
    deleting,
    presentPasswordModal,
    setPresentPasswordModal,
    inputText,
    setInputText,
    deleteAccount
  };
}
