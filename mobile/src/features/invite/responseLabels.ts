import type { TFunction } from "i18next";

export const RSVP_RESPONSES = ["accept", "maybe", "decline"];

export function responseLabel(t: TFunction, response: string): string {
  return t(`invite.responseStatus.${response}`, { defaultValue: response });
}
