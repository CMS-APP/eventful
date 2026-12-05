import { useTranslation } from "react-i18next";

import { Screen } from "@/components/screen/Screen";
import { colors } from "@/design-system/tokens/colors";

export function PhotoBoothInspiration() {
  const { t } = useTranslation();
  return (
    <Screen
      headerConfig={{
        type: "curvy",
        curvyHeaderProps: {
          title: t("photoBooth.inspiration.title"),
          backgroundColor: colors.primary,
          icon: "star",
          color: colors.white,
          accountButton: false,
          backAction: true
        }
      }}
    ></Screen>
  );
}
