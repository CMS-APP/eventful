import { StyleSheet, TouchableOpacity, View } from "react-native";

import { useNavigation } from "@react-navigation/native";

import { FontAwesome5 } from "@expo/vector-icons";

import { IconButtonV2 } from "@/design-system/components/buttons/IconButtonV2";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { haptics } from "@/utils/haptics";

import { RootHeaderArcs } from "./RootHeaderArcs";

type StackHeaderTabs = {
  options: { label: string; value: string }[];
  selected: string;
  onSelect: (value: string) => void;
};

export type StackHeaderProps = {
  title: string;
  icon?: keyof typeof FontAwesome5.glyphMap;
  onBack?: () => void;
  tabs?: StackHeaderTabs;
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
        <IconButtonV2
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

      {tabs && (
        <View style={styles.tabs}>
          {tabs.options.map((option) => {
            const selected = option.value === tabs.selected;
            return (
              <TouchableOpacity
                key={option.value}
                style={styles.tab}
                hitSlop={getHitSlop("small")}
                onPress={() => {
                  haptics.soft();
                  tabs.onSelect(option.value);
                }}
              >
                <Text
                  type="body"
                  color={selected ? colors.secondary : colors.primaryTint2}
                  style={selected && styles.tabSelected}
                >
                  {option.label}
                </Text>
                <View
                  style={[styles.underline, selected && styles.underlineOn]}
                />
              </TouchableOpacity>
            );
          })}
        </View>
      )}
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
    gap: 8,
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
    backgroundColor: colors.transparent,
    borderRadius: 1,
    height: 2,
    width: "60%"
  },
  underlineOn: {
    backgroundColor: colors.secondary
  }
});
