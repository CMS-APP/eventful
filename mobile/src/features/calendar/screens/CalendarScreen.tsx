import { useTranslation } from "react-i18next";

import { RootHeader } from "@/components/new/RootHeader";
import { Screen } from "@/components/new/Screen";

import { Calendar } from "../components/Calendar";

export function CalendarScreen() {
  const { t } = useTranslation();
  return (
    <Screen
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
