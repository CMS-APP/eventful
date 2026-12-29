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

interface EventDecorScreenEditProps {
  navigation: StackNavigationProp<AllStackParamList>;
  route: RouteProp<EventsStackParamList, "EventEditDecor">;
}

export function EventDecorScreenEdit({
  navigation,
  route
}: EventDecorScreenEditProps) {
  const { t } = useTranslation();
  const { event, setEvent } = useEventEditor(route.params.event);

  return (
    <Screen
      header={
        <RootHeader
          title={t("events.budgetCategories.decor")}
          icon="gift"
          back={true}
        />
      }
    >
      <View style={styles.contentContainer}>
        <EventBudgetCategoryEdit
          event={event}
          setEvent={setEvent}
          field="decorItems"
          title="Decor"
        />

        <Input
          label={t("events.categoryNotes.decorPlaceholder")}
          placeholder={t("events.categoryNotes.decorHint")}
          value={event.decor}
          onChangeText={(text) =>
            setEvent((prev) => ({ ...prev, decor: text ?? "" }))
          }
          multilineProps={{
            numberOfLines: 10,
            height: 100
          }}
        />

        <AmazonButton type={"Decor"} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    gap: 16,
    paddingHorizontal: 16
  }
});
