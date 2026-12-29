import { useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AllStackParamList, EventsStackParamList } from "@/app/navigation";
import { RootHeader } from "@/components/screen/RootHeader";
import { Screen } from "@/components/screen/Screen";
import { Input } from "@/design-system/components/inputs/Input";
import { AmazonButton } from "@/features/events/components/misc/AmazonButton";

import { EventBudgetCategoryEdit } from "../components/budget/EventBudgetCategoryEdit";
import { useEventEditor } from "../hooks/useEventEditor";

interface EventFoodScreenEditProps {
  navigation: StackNavigationProp<AllStackParamList>;
  route: RouteProp<EventsStackParamList, "EventEditFood">;
}

export function EventFoodScreenEdit({
  navigation,
  route
}: EventFoodScreenEditProps) {
  const { t } = useTranslation();
  const { event, setEvent } = useEventEditor(route.params.event);

  return (
    <Screen
      header={
        <RootHeader
          title={t("events.budgetCategories.food")}
          icon="utensils"
          back={true}
        />
      }
    >
      <View style={styles.contentContainer}>
        <EventBudgetCategoryEdit
          event={event}
          setEvent={setEvent}
          field="foodItems"
          title="Food"
        />

        <Input
          label={t("events.categoryNotes.foodPlaceholder")}
          placeholder={t("events.categoryNotes.foodHint")}
          value={event.food}
          onChangeText={(text) =>
            setEvent((prev) => ({ ...prev, food: text ?? "" }))
          }
          multilineProps={{
            numberOfLines: 10,
            height: 100
          }}
        />

        <AmazonButton type={"Food"} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    gap: 16,
    marginHorizontal: 16
  }
});
