import * as Sentry from "@sentry/react-native";

export function logError(message: string, error?: unknown) {
  console.error(message, error ?? "");
  Sentry.captureException(error instanceof Error ? error : new Error(message), {
    extra: { message, error }
  });
}
