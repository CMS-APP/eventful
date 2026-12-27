import { StyleSheet, TouchableOpacity, View } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { IconButtonV2 } from "@/design-system/components/buttons/IconButtonV2";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { getMonthName } from "@/utils/date";
import { haptics } from "@/utils/haptics";

interface CalendarHeaderProps {
  currentMonth: number;
  currentYear: number;
  monthChange: (direction: number) => void;
  refresh: () => void;
}

export function CalendarHeader({
  currentMonth,
  currentYear,
  monthChange,
  refresh
}: CalendarHeaderProps) {
  const handlePreviousPress = () => {
    haptics.soft();
    monthChange(-1);
  };

  const handleNextPress = () => {
    haptics.soft();
    monthChange(1);
  };

  return (
    <View style={styles.container}>
      <View style={styles.flex} />
      <View style={styles.header}>
        <TouchableOpacity
          onPress={handlePreviousPress}
          hitSlop={getHitSlop("small")}
        >
          <FontAwesome5 name="chevron-left" size={32} color={colors.black} />
        </TouchableOpacity>

        <View style={styles.monthYearText}>
          <Text type="header" color={colors.black}>
            {getMonthName(currentMonth, "short")}
          </Text>
          <Text type="subHeader" color={colors.black}>
            {currentYear}
          </Text>
        </View>

        <TouchableOpacity
          onPress={handleNextPress}
          hitSlop={getHitSlop("small")}
        >
          <FontAwesome5 name="chevron-right" size={32} color={colors.black} />
        </TouchableOpacity>
      </View>

      <View style={styles.flex}>
        <IconButtonV2
          icon="arrows-rotate"
          onPress={refresh}
          color={colors.primary}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 16,
    paddingHorizontal: 24
  },
  flex: {
    alignItems: "flex-end",
    flex: 1
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    flex: 2,
    justifyContent: "center"
  },
  monthYearText: {
    alignItems: "center",
    width: 100
  }
});
