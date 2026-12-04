export const RSVP_RESPONSES = ["accept", "maybe", "decline"];

const RESPONSE_LABEL_KEYS: Record<string, string> = {
  accept: "invite.responseStatus.accept",
  maybe: "invite.responseStatus.maybe",
  pending: "invite.responseStatus.maybe",
  decline: "invite.responseStatus.decline"
};

export function getResponseLabelKey(response: string): string | undefined {
  return RESPONSE_LABEL_KEYS[response];
}
