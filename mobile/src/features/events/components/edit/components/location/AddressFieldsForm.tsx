import { useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { TextButton } from "@/design-system/components/buttons/TextButton";
import { Input } from "@/design-system/components/inputs/Input";
import { colors } from "@/design-system/tokens/colors";
import {
  AddressField,
  AddressFieldKey,
  AddressValues
} from "@/services/address/addressFormat";

interface AddressFieldsFormProps {
  fields: AddressField[];
  values: AddressValues;
  countryName: string;
  onFieldChange: (key: AddressFieldKey, text: string) => void;
  onCountryNameChange: (text: string) => void;
  onClear: () => void;
}

export function AddressFieldsForm({
  fields,
  values,
  countryName,
  onFieldChange,
  onCountryNameChange,
  onClear
}: AddressFieldsFormProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.addressFields}>
      {fields.map((field) => (
        <Input
          key={field.key}
          label={field.label}
          placeholder=""
          value={values[field.key] ?? ""}
          onChangeText={(text) => onFieldChange(field.key, text)}
        />
      ))}

      <Input
        label={t("events.location.countryPlaceholder")}
        placeholder=""
        value={countryName}
        onChangeText={onCountryNameChange}
      />

      <View style={styles.clearAddressButton}>
        <TextButton
          text={t("events.location.clearAddress")}
          textColor={colors.primary}
          textAlign="center"
          type="body"
          onPress={() => onClear()}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  addressFields: {
    gap: 6
  },
  clearAddressButton: {
    alignSelf: "center"
  }
});
