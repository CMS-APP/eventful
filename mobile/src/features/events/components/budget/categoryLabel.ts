import type { TFunction } from "i18next";

import { CATEGORY_CONFIG } from "@/features/events/utils/budget";

export function getCategoryLabel(t: TFunction, title: string): string {
  const category = CATEGORY_CONFIG.find((config) => config.title === title);
  return category ? t(category.titleKey) : title;
}
