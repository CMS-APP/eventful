export interface SignInErrorDetail {
  field: "email" | "password";
  messageKey: string;
}

export const SIGN_IN_ERROR_DETAILS: Record<string, SignInErrorDetail> = {
  "auth/user-not-found": {
    field: "email",
    messageKey: "auth.signInErrors.userNotFound"
  },
  "auth/wrong-password": {
    field: "password",
    messageKey: "auth.signInErrors.wrongPassword"
  },
  "auth/too-many-requests": {
    field: "password",
    messageKey: "auth.signInErrors.tooManyRequests"
  },
  "auth/invalid-email": {
    field: "email",
    messageKey: "auth.signInErrors.invalidEmail"
  },
  "auth/user-disabled": {
    field: "email",
    messageKey: "auth.signInErrors.userDisabled"
  },
  "auth/network-request-failed": {
    field: "password",
    messageKey: "auth.signInErrors.networkRequestFailed"
  },
  "auth/invalid-credential": {
    field: "password",
    messageKey: "auth.signInErrors.invalidCredential"
  }
};
