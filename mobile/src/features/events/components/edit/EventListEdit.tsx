import { Fragment } from "react";

import { StyleSheet, View } from "react-native";

import { Divider } from "@/design-system/components/layout/Divider";
import { card } from "@/design-system/tokens/card";

import { EventListItem } from "./EventListItem";

interface EventListEditProps {
  itemList: string[];
  completeList: boolean[];
  removeItem: (index: number) => void;
  completeItem: (index: number) => void;
  onPrevTextChange: (text: string, index: number) => void;
  itemTextFinish: (index: number) => void;
}

export function EventListEdit({
  itemList,
  completeList,
  removeItem,
  completeItem,
  onPrevTextChange,
  itemTextFinish
}: EventListEditProps) {
  if (itemList.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      {itemList.map((item, index) => (
        <Fragment key={index}>
          {index > 0 && <Divider />}
          <View style={styles.row}>
            <EventListItem
              item={item}
              index={index}
              removeItem={removeItem}
              completeItem={completeItem}
              onPrevTextChange={onPrevTextChange}
              itemTextFinish={itemTextFinish}
              completeList={completeList}
            />
          </View>
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...card.medium,
    paddingHorizontal: 16
  },
  row: {
    paddingVertical: 14
  }
});
