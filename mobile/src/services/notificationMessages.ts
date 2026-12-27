import i18n, { type SupportedLanguage, appLanguage } from "@/locale/i18n";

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
