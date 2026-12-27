import { useTranslation } from "react-i18next";

import { useState } from "react";

import { Screen } from "@/components/screen/Screen";
import { StackHeader } from "@/components/screen/StackHeader";

import { LayoutTab } from "../components/customise/tabs/LayoutTab";
import { SettingsTab } from "../components/customise/tabs/SettingsTab";
import { TextColorsTab } from "../components/customise/tabs/TextColorsTab";

export function PhotoBoothCustomise() {
  const { t } = useTranslation();
  const [tab, setTab] = useState("layout");

  return (
    <Screen
      header={
        <StackHeader
          title={t("photoBooth.customise.title")}
          icon="cog"
          tabs={{
            options: [
              { label: t("photoBooth.layoutTab.layout"), value: "layout" },
              { label: t("photoBooth.textColorsTab.text"), value: "text" },
              { label: t("common.settings"), value: "settings" }
            ],
            selected: tab,
            onSelect: setTab
          }}
        />
      }
    >
      {tab === "layout" && <LayoutTab />}
      {tab === "text" && <TextColorsTab />}
      {tab === "settings" && <SettingsTab />}
    </Screen>
  );
}
