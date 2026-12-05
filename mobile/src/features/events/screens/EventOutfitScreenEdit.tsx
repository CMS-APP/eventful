import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { StyleSheet, View } from "react-native";

import { RouteProp } from "@react-navigation/native";

import { EventsStackParamList } from "@/app/navigation";
import { Screen } from "@/components/screen/Screen";
import { Input } from "@/design-system/components/inputs/Input";
import { colors } from "@/design-system/tokens/colors";
import { UserState } from "@/store/UserSlice";

import { EventBudgetCategoryEdit } from "../components/budget/EventBudgetCategoryEdit";
import { useEventEditor } from "../hooks/useEventEditor";

interface EventOutfitScreenEditProps {
  route: RouteProp<EventsStackParamList, "EventEditOutfit">;
}

export function EventOutfitScreenEdit({ route }: EventOutfitScreenEditProps) {
  const { t } = useTranslation();
  const premium = useSelector((state: UserState) => state.premium);
  const { event, setEvent } = useEventEditor(route.params.event);

  return (
    <Screen
      headerConfig={{
        type: "flat",
        flatHeaderProps: {
          title: t("events.budgetCategories.outfit"),
          backgroundColor: colors.primaryTint,
          dark: true,
          backAction: true,
          icon: "tshirt"
        },
        backgroundColor: colors.primaryTint
      }}
      contentConfig={{
        tabBarPresent: true,
        backgroundColor: colors.primaryTint
      }}
    >
      <View style={styles.content}>
        <EventBudgetCategoryEdit
          event={event}
          setEvent={setEvent}
          field="outfitItems"
          title="Outfit"
        />

        <Input
          placeholder={
            premium
              ? t("events.categoryNotes.outfitPlaceholder")
              : t("events.budgetCategories.outfit")
          }
          value={event.outfit}
          onChangeText={(text) =>
            setEvent((prev) => ({ ...prev, outfit: text ?? "" }))
          }
          dark
          backgroundColor={colors.white}
          textColor={colors.black}
          multilineProps={{
            numberOfLines: 10,
            height: 100
          }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
    paddingHorizontal: 16
  }
});
