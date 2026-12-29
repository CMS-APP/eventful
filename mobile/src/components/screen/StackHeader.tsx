import { useState } from "react";

import {
  type LayoutChangeEvent,
  StyleSheet,
  TouchableOpacity,
  View
} from "react-native";

import { useNavigation } from "@react-navigation/native";

import { FontAwesome5 } from "@expo/vector-icons";

import { IconButton } from "@/design-system/components/buttons/IconButton";
import { SlidingUnderline } from "@/design-system/components/buttons/SlidingUnderline";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { haptics } from "@/utils/haptics";

import { RootHeaderArcs } from "./RootHeaderArcs";

type StackHeaderTabsProps = {
  options: { label: string; value: string }[];
  selected: string;
  onSelect: (value: string) => void;
};

const UNDERLINE_WIDTH_RATIO = 0.6;

function StackHeaderTabs({
  options,
  selected,
  onSelect
}: StackHeaderTabsProps) {
  const [rowWidth, setRowWidth] = useState(0);
  const selectedIndex = options.findIndex(
    (option) => option.value === selected
  );

  return (
    <View
      style={styles.tabs}
      onLayout={(event: LayoutChangeEvent) =>
        setRowWidth(event.nativeEvent.layout.width)
      }
    >
      {options.map((option) => {
        const isSelected = option.value === selected;
        return (
          <TouchableOpacity
            key={option.value}
            style={styles.tab}
            hitSlop={getHitSlop("small")}
            onPress={() => {
              haptics.soft();
              onSelect(option.value);
            }}
          >
            <Text
              type="body"
              color={isSelected ? colors.secondary : colors.primaryTint2}
              style={isSelected && styles.tabSelected}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        );
      })}

      {rowWidth > 0 && (
        <SlidingUnderline
          index={selectedIndex}
          count={options.length}
          width={rowWidth}
          color={colors.secondary}
          widthRatio={UNDERLINE_WIDTH_RATIO}
          style={styles.underline}
        />
      )}
    </View>
  );
}

export type StackHeaderProps = {
  title: string;
  icon?: keyof typeof FontAwesome5.glyphMap;
  onBack?: () => void;
  tabs?: StackHeaderTabsProps;
  modal?: boolean;
};

export function StackHeader({
  title,
  icon,
  onBack,
  tabs,
  modal
}: StackHeaderProps) {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <RootHeaderArcs />

      <View style={[styles.headerRow, modal && styles.headerRowModal]}>
        <IconButton
          icon="arrow-left"
          color={colors.white}
          onPress={onBack ?? navigation.goBack}
          size="large"
        />

        <View style={styles.titleRow}>
          {icon && <FontAwesome5 name={icon} color={colors.white} size={24} />}
          <Text
            type="header"
            color="white"
            numberOfLines={1}
            style={styles.title}
          >
            {title}
          </Text>
        </View>

        <View style={styles.spacer} />
      </View>

      {tabs && <StackHeaderTabs {...tabs} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primary,
    zIndex: 1
  },
  headerRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 12
  },
  headerRowModal: {
    paddingTop: 24
  },
  spacer: {
    width: 24
  },
  tab: {
    alignItems: "center",
    flex: 1,
    paddingBottom: 10,
    paddingTop: 6
  },
  tabSelected: {
    fontFamily: "poppinsMedium"
  },
  tabs: {
    flexDirection: "row",
    marginHorizontal: 24,
    paddingBottom: 12
  },
  title: {
    flexShrink: 1
  },
  titleRow: {
    alignItems: "center",
    flexDirection: "row",
    flexShrink: 1,
    gap: 8
  },
  underline: {
    borderRadius: 1,
    bottom: 12,
    left: 0,
    position: "absolute"
  }
});
