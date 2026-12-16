import { FieldValue, Timestamp } from "@react-native-firebase/firestore";

import type { SupportedLanguage } from "@/locale/i18n";

export interface User {
  uid: string;
  email?: string;
  emailVerified: boolean;
  authProvider?: "password" | "apple.com" | "google.com";
  name: string;
  firstName?: string;
  lastName?: string;
  searchName?: string;
  username: string;
  usernameCreateDate?: Timestamp | number;
  usernameUpdateDate?: Timestamp | number;
  pushTokens: string[];
  pushNotifications?: boolean;
  emailNotifications?: boolean;
  platform?: string | number;
  version?: string | number;
  appVersion?: string | number;
  appBuildVersion?: string;
  osVersion?: string;
  deviceModel?: string;
  deviceType?: string;
  isPhysicalDevice?: boolean;
  region?: string;
  locale?: string;
  language?: SupportedLanguage;
  databaseUpdate?: string;
  lastLaunchedAt?: Timestamp | FieldValue;
  profilePictureHash?: string;
  spotifyData?: {
    spotifyAccessToken: string;
    spotifyExpirationDate: string;
  };
  appleOnboardingName?: {
    firstName?: string | null;
    lastName?: string | null;
  };
  googleOnboardingName?: {
    firstName?: string;
    lastName?: string;
  };
}
