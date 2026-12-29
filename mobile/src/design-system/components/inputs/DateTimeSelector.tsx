import DateTimePicker, {
  DateTimePickerAndroid
} from "@react-native-community/datetimepicker";
import { useTranslation } from "react-i18next";

import { useEffect, useRef } from "react";

import { Platform, StyleSheet, View } from "react-native";

import { Button } from "@/design-system/components/buttons/Button";
import { ModalView } from "@/design-system/components/overlays/ModalView";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";

interface DateTimeSelectorProps {
  date: Date;
  setDate: (date: Date) => void;
  showPicker: boolean;
  setShowPicker: (show: boolean) => void;
  mode?: "date" | "time";
}

export function DateTimeSelector(props: DateTimeSelectorProps) {
  if (Platform.OS === "android") {
    return <AndroidDateTimeDialog {...props} />;
  }
  return <IOSDateTimeSheet {...props} />;
}

function AndroidDateTimeDialog({
  date,
  setDate,
  showPicker,
  setShowPicker,
  mode = "date"
}: DateTimeSelectorProps) {
  const latest = useRef({ date, setDate, setShowPicker });

  useEffect(() => {
    latest.current = { date, setDate, setShowPicker };
  });

  useEffect(() => {
    if (!showPicker) return;

    DateTimePickerAndroid.open({
      value: latest.current.date,
      mode,
      onChange: (event, value) => {
        if (event.type === "set" && value) {
          latest.current.setDate(value);
        }
        latest.current.setShowPicker(false);
      }
    });
  }, [showPicker, mode]);

  return null;
}

function IOSDateTimeSheet({
  date,
  setDate,
  showPicker,
  setShowPicker,
  mode = "date"
}: DateTimeSelectorProps) {
  const { t } = useTranslation();

  return (
    <ModalView
      show={showPicker}
      setShow={setShowPicker}
      backgroundColor={colors.white}
      borderColor={colors.lightGray + "40"}
    >
      <Text type="header" color={colors.black}>
        {t(
          mode === "date"
            ? "components.dateTimeSelector.datePickerTitle"
            : "components.dateTimeSelector.timePickerTitle"
        )}
      </Text>

      <View style={styles.pickerContainer}>
        <DateTimePicker
          themeVariant="light"
          value={date}
          mode={mode}
          display={mode === "date" ? "inline" : "spinner"}
          minuteInterval={1}
          accentColor={colors.secondary}
          onChange={(_, value) => {
            if (value) setDate(value);
          }}
        />
      </View>

      <Button
        text={t("common.save")}
        textColor={colors.white}
        color={colors.primary}
        onPress={() => setShowPicker(false)}
        leadingIcon="check"
      />
    </ModalView>
  );
}

const styles = StyleSheet.create({
  pickerContainer: {
    alignItems: "center"
  }
});
