import { useTranslation } from "react-i18next";

import { RootHeader } from "@/components/screen/RootHeader";
import { Screen } from "@/components/screen/Screen";

import { Calendar } from "../components/Calendar";

export function CalendarScreen() {
  const { t } = useTranslation();
  return (
    <Screen
      headerPadding={false}
      header={
        <RootHeader
          title={t("calendar.calendar.title")}
          icon="calendar"
          accountButton={true}
        />
      }
    >
      <Calendar />
    </Screen>
  );
}
