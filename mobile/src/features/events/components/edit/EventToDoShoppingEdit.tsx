import { useTranslation } from "react-i18next";

import { useCallback, useState } from "react";

import { StyleSheet, View } from "react-native";

import { IconButton } from "@/design-system/components/buttons/IconButton";
import { SegmentedControl } from "@/design-system/components/buttons/SegmentedControl";
import { Input } from "@/design-system/components/inputs/Input";
import { colors } from "@/design-system/tokens/colors";
import { TO_DO_TAB_LABEL_KEYS } from "@/features/events/constants";
import { trackEventListItemAdded } from "@/services/analytics/events";
import { maybeRequestReview } from "@/services/review/review";
import { Event } from "@/types/Event";
import { haptics } from "@/utils/haptics";

import { EventListEdit } from "./EventListEdit";
import { EventListProgressBar } from "./EventListProgressBar";

type ListType = "toDoList" | "shoppingList";

const TO_DO_TABS = Object.keys(TO_DO_TAB_LABEL_KEYS);

interface EventToDoShoppingEditProps {
  event: Event;
  setEvent: (event: Event) => void;
  initialTab?: string;
}

export function EventToDoShoppingEdit({
  event,
  setEvent,
  initialTab
}: EventToDoShoppingEditProps) {
  const { t } = useTranslation();
  const [selectedButton, setSelectedButton] = useState(
    initialTab ?? "To Do List"
  );
  const listType: ListType =
    selectedButton === "To Do List" ? "toDoList" : "shoppingList";
  const label = t(
    listType === "toDoList"
      ? "events.toDoShopping.newToDoPlaceholder"
      : "events.toDoShopping.newShoppingPlaceholder"
  );
  const placeholder = t(
    listType === "toDoList"
      ? "events.toDoShopping.newToDoHint"
      : "events.toDoShopping.newShoppingHint"
  );

  const [itemList, setItemList] = useState<string[]>(() =>
    ((event as any)[listType] || []).map((item: { item: string }) => item.item)
  );
  const [completeList, setCompleteList] = useState<boolean[]>(() =>
    ((event as any)[listType] || []).map(
      (item: { complete: boolean }) => item.complete
    )
  );
  const [newText, setNewText] = useState("");

  const [prevEvent, setPrevEvent] = useState(event);
  const [prevListType, setPrevListType] = useState(listType);
  if (event !== prevEvent || listType !== prevListType) {
    setPrevEvent(event);
    setPrevListType(listType);
    const data = (event as any)[listType] || [];
    setItemList(data.map((item: { item: string }) => item.item));
    setCompleteList(data.map((item: { complete: boolean }) => item.complete));
  }

  const createDataToBeSaved = useCallback(
    (items: string[], completes: boolean[]) =>
      items.map((item, index) => ({ item, complete: completes[index] })),
    []
  );

  const saveData = useCallback(
    (items: string[], completes: boolean[]) => {
      setEvent({
        ...event,
        [listType]: createDataToBeSaved(items, completes)
      });
    },
    [setEvent, event, listType, createDataToBeSaved]
  );

  const onPrevTextChange = useCallback((text: string, index: number) => {
    setItemList((prev) => {
      const updated = [...prev];
      updated[index] = text;
      return updated;
    });
  }, []);

  const completeItem = useCallback(
    (index: number) => {
      const updated = [...completeList];
      updated[index] = !updated[index];
      setCompleteList(updated);
      saveData(itemList, updated);
      haptics.soft();
      if (updated[index] && updated.every(Boolean)) {
        maybeRequestReview();
      }
    },
    [completeList, itemList, saveData]
  );

  const removeItem = useCallback(
    (index: number) => {
      const updatedList = [...itemList];
      updatedList.splice(index, 1);
      setItemList(updatedList);

      const updatedCompleteList = [...completeList];
      updatedCompleteList.splice(index, 1);
      setCompleteList(updatedCompleteList);

      saveData(updatedList, updatedCompleteList);
      haptics.error();
    },
    [itemList, completeList, saveData]
  );

  const itemTextFinish = useCallback(
    (index: number) => {
      if (itemList[index]?.trim() === "") {
        removeItem(index);
      }
    },
    [itemList, removeItem]
  );

  const handleAddPress = useCallback(() => {
    if (newText.trim() === "") return;

    const newItemList = [...itemList, newText];
    const newCompleteList = [...completeList, false];
    setItemList(newItemList);
    setCompleteList(newCompleteList);
    setNewText("");
    saveData(newItemList, newCompleteList);
    trackEventListItemAdded(listType);
  }, [itemList, completeList, newText, listType, saveData]);

  const doneCount = completeList.filter(Boolean).length;

  return (
    <View style={styles.container}>
      <SegmentedControl
        selections={TO_DO_TABS}
        labels={TO_DO_TABS.map((tab) => t(TO_DO_TAB_LABEL_KEYS[tab]))}
        selectedButton={selectedButton}
        setSelectedButton={setSelectedButton}
        pressColor={colors.primary}
        nonPressColor={colors.gray}
      />

      <View style={[styles.paddedSection, styles.inputSection]}>
        <View style={styles.inputContainer}>
          <Input
            label={label}
            placeholder={placeholder}
            value={newText}
            onChangeText={setNewText}
            onSubmitEditing={handleAddPress}
            flex
          />

          <View style={styles.addButton}>
            <IconButton
              icon="plus"
              size="large"
              color={colors.primary}
              onPress={handleAddPress}
            />
          </View>
        </View>
      </View>

      <View style={styles.paddedSection}>
        <EventListProgressBar total={itemList.length} doneCount={doneCount} />

        <EventListEdit
          itemList={itemList}
          completeList={completeList}
          removeItem={removeItem}
          completeItem={completeItem}
          onPrevTextChange={onPrevTextChange}
          itemTextFinish={itemTextFinish}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  addButton: {
    marginTop: 24
  },
  container: {
    flex: 1
  },
  inputContainer: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12
  },
  inputSection: {
    paddingTop: 16
  },
  paddedSection: {
    gap: 12,
    paddingBottom: 12,
    paddingHorizontal: 16
  }
});
