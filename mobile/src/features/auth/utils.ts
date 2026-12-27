import { AppleRequestResponse } from "@invertase/react-native-apple-authentication";
import { FirebaseAuthTypes } from "@react-native-firebase/auth";

import { savePrivateUserData } from "@/services/firebase/user";

export async function saveAppleOnboardingName(
  user: FirebaseAuthTypes.User,
  fullName: AppleRequestResponse["fullName"]
) {
  await savePrivateUserData(user.uid, {
    appleOnboardingName: {
      firstName: fullName?.givenName,
      lastName: fullName?.familyName
    }
  });
}

export async function saveGoogleOnboardingName(
  user: FirebaseAuthTypes.User,
  profile: Record<string, any>
) {
  await savePrivateUserData(user.uid, {
    googleOnboardingName: {
      firstName: profile?.given_name,
      lastName: profile?.family_name || ""
    }
  });
}
