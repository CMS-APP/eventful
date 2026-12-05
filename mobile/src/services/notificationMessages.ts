import { textFormatter } from "@/design-system/tokens/fonts";
import i18n, {
  type SupportedLanguage,
  appLanguage,
  toSupportedLanguage
} from "@/locale/i18n";
import type { User } from "@/types/User";

export type NotificationKind = "follow" | "invite" | "response";

export interface NotificationParams {
  name: string;
  username: string;
  eventName?: string;
  response?: string;
}

export interface NotificationMessage {
  title: string;
  body: string;
}

const RESPONSE_KEY_SUFFIX: Record<string, string> = {
  accept: "responseAccepted",
  decline: "responseDeclined",
  maybe: "responseMaybe"
};

function responseKeySuffix(response?: string) {
  return RESPONSE_KEY_SUFFIX[response ?? ""] ?? "responseChanged";
}

export function getUserLanguage(
  user?: Pick<User, "language" | "locale"> | null
): SupportedLanguage {
  return (
    toSupportedLanguage(user?.language) ??
    toSupportedLanguage(user?.locale) ??
    "en"
  );
}

export function buildPushMessage(
  kind: NotificationKind,
  params: NotificationParams,
  language: SupportedLanguage
): NotificationMessage {
  const t = i18n.getFixedT(language);
  const eventName = params.eventName?.trim() ?? "";

  switch (kind) {
    case "follow":
      return {
        title: t("services.pushNotifications.followTitle", { ...params }),
        body: t("services.pushNotifications.followBody")
      };
    case "invite":
      return {
        title: textFormatter(
          eventName,
          50,
          t("services.notifications.eventInviteTitle")
        ),
        body: t("services.notifications.invitedYouBody", { ...params })
      };
    case "response":
      return {
        title: textFormatter(
          eventName,
          50,
          t("services.notifications.eventFallback")
        ),
        body: t(
          `services.pushNotifications.${responseKeySuffix(params.response)}`,
          { ...params }
        )
      };
  }
}

export function buildUpdateMessage(
  kind: NotificationKind,
  params: NotificationParams,
  language: SupportedLanguage = appLanguage
): NotificationMessage {
  const t = i18n.getFixedT(language);

  switch (kind) {
    case "follow":
      return {
        title: params.name,
        body: t("services.notifications.startedFollowingBody", {
          username: params.username
        })
      };
    case "invite":
      return {
        title: t("services.notifications.eventInviteTitle"),
        body: t("services.notifications.invitedYouBody", { ...params })
      };
    case "response":
      return {
        title: t("services.invite.responseTitle"),
        body: t(`services.invite.${responseKeySuffix(params.response)}`, {
          ...params,
          eventName:
            params.eventName?.trim() || t("services.invite.yourEventFallback")
        })
      };
  }
}
