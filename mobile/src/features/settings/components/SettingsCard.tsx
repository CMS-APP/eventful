import { ActivityIndicator } from "react-native-paper";

import { Fragment } from "react";

import { StyleSheet, Switch, TouchableOpacity, View } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { Divider } from "@/design-system/components/layout/Divider";
import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";

export interface SettingsCardRow {
  icon: keyof typeof FontAwesome5.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
  showChevron?: boolean;
  destructive?: boolean;
  loading?: boolean;
  toggle?: {
    value: boolean;
    onToggle: () => void;
  };
}

interface SettingsCardProps {
  rows: SettingsCardRow[];
}

export function SettingsCard({ rows }: SettingsCardProps) {
  return (
    <View style={styles.container}>
      {rows.map((row, index) => {
        const tintColor = row.destructive ? colors.tertiary : colors.primary;

        return (
          <Fragment key={row.label}>
            {index > 0 && <Divider />}
            <TouchableOpacity
              onPress={row.toggle ? row.toggle.onToggle : row.onPress}
              disabled={row.loading || (!row.toggle && !row.onPress)}
              hitSlop={getHitSlop("small")}
              style={styles.row}
            >
              <View style={styles.iconContainer}>
                <FontAwesome5 name={row.icon} size={18} color={tintColor} />
              </View>

              <View style={styles.labelColumn}>
                <Text
                  type="subHeader"
                  color={row.destructive ? colors.tertiary : colors.black}
                >
                  {row.label}
                </Text>
                {row.value && (
                  <Text type="body" color={colors.gray}>
                    {row.value}
                  </Text>
                )}
              </View>

              {row.loading ? (
                <ActivityIndicator size="small" color={colors.gray} />
              ) : row.toggle ? (
                <Switch
                  value={row.toggle.value}
                  onValueChange={row.toggle.onToggle}
                  trackColor={{ true: colors.primary, false: colors.lightGray }}
                  thumbColor={colors.white}
                  ios_backgroundColor={colors.lightGray}
                />
              ) : (
                (row.showChevron ?? true) && (
                  <FontAwesome5
                    name="chevron-right"
                    size={14}
                    color={colors.gray}
                  />
                )
              )}
            </TouchableOpacity>
          </Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...card.medium,
    borderRadius: 20,
    paddingHorizontal: 16,
    width: "100%"
  },
  iconContainer: {
    alignItems: "center",
    width: 20
  },
  labelColumn: {
    flex: 1,
    gap: 2
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 16,
    paddingVertical: 16
  }
});
