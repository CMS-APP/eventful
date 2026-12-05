export const LEGACY_EVENT_NAME = "Event";
export const LEGACY_NO_ADDRESS = "No address";

export function cleanLinkText(value: unknown, legacyPlaceholder: string) {
  if (typeof value !== "string") {
    return "";
  }
  const trimmed = value.trim();
  return trimmed === legacyPlaceholder ? "" : trimmed;
}
