import { useTranslation } from "react-i18next";

import { Screen } from "@/components/screen/Screen";
import { colors } from "@/design-system/tokens/colors";

import { Calendar } from "../components/Calendar";

export function CalendarScreen() {
  const { t } = useTranslation();
  return (
    <Screen
      headerConfig={{
        type: "curvy",
        curvyHeaderProps: {
          title: t("calendar.calendar.title"),
          color: colors.white,
          backgroundColor: colors.primary,
          icon: "calendar"
        }
      }}
    >
      <Calendar />
    </Screen>
  );
}
