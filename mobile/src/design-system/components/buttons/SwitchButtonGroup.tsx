import { Children, Fragment, type ReactNode } from "react";

import { StyleSheet, View } from "react-native";

import { Divider } from "@/design-system/components/layout/Divider";
import { card } from "@/design-system/tokens/card";

export function SwitchButtonGroup({ children }: { children: ReactNode }) {
  const rows = Children.toArray(children);

  return (
    <View style={styles.group}>
      {rows.map((row, index) => (
        <Fragment key={index}>
          {index > 0 && <Divider />}
          {row}
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    ...card.medium,
    paddingHorizontal: 16,
    paddingVertical: 4
  }
});
