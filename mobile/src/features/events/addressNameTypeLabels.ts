import i18n from "@/locale/i18n";

export const ADDRESS_NAME_TYPE_LABEL_KEYS: Record<string, string> = {
  area: "events.addressFieldLabels.area",
  city: "events.addressFieldLabels.city",
  county: "events.addressFieldLabels.county",
  department: "events.addressFieldLabels.department",
  district: "events.addressFieldLabels.district",
  do_si: "events.addressFieldLabels.province",
  eircode: "events.addressFieldLabels.eircode",
  emirate: "events.addressFieldLabels.emirate",
  island: "events.addressFieldLabels.island",
  neighborhood: "events.addressFieldLabels.neighborhood",
  oblast: "events.addressFieldLabels.oblast",
  parish: "events.addressFieldLabels.parish",
  pin: "events.addressFieldLabels.pinCode",
  post_town: "events.addressFieldLabels.postTown",
  postal: "events.addressFieldLabels.postcode",
  prefecture: "events.addressFieldLabels.prefecture",
  province: "events.addressFieldLabels.province",
  state: "events.addressFieldLabels.state",
  suburb: "events.addressFieldLabels.suburb",
  townland: "events.addressFieldLabels.townland",
  village_township: "events.addressFieldLabels.villageTownship",
  zip: "events.addressFieldLabels.zipCode"
};

export function labelFromNameType(
  nameType: string | undefined,
  fallback: string
): string {
  if (!nameType) {
    return fallback;
  }

  const key = ADDRESS_NAME_TYPE_LABEL_KEYS[nameType];
  if (key) {
    return i18n.t(key);
  }

  return nameType
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}
