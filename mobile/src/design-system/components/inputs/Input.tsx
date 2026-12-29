import React, { useState } from "react";

import {
  KeyboardTypeOptions,
  StyleSheet,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View
} from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";

import { textStyles } from "../../tokens/text";

interface InputProps {
  placeholder: string;
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  multilineProps?: {
    numberOfLines?: number;
    height?: number;
  };
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: TextInputProps["autoCapitalize"];
  autoCorrect?: boolean;
  autoComplete?: TextInputProps["autoComplete"];
  textContentType?: TextInputProps["textContentType"];
  password?: boolean;
  editable?: boolean;
  children?: React.ReactNode;
  flex?: boolean;
  onSubmitEditing?: () => void;
}

export function Input({
  placeholder,
  label,
  value,
  onChangeText,
  multilineProps,
  keyboardType = "default",
  autoCapitalize,
  autoCorrect,
  autoComplete,
  textContentType,
  password = false,
  editable = true,
  children,
  flex = false,
  onSubmitEditing
}: InputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isEmailInput = keyboardType === "email-address";
  const resolvedAutoCapitalize =
    autoCapitalize ?? (password || isEmailInput ? "none" : "sentences");
  const resolvedAutoCorrect = autoCorrect ?? !(password || isEmailInput);
  const resolvedAutoComplete =
    autoComplete ?? (password ? "password" : isEmailInput ? "email" : "off");
  const resolvedTextContentType =
    textContentType ??
    (password ? "password" : isEmailInput ? "emailAddress" : undefined);

  const inputStyle = {
    ...styles.input,
    height: multilineProps?.height,
    textAlignVertical: multilineProps ? ("top" as const) : undefined
  };

  return (
    <View
      style={[
        styles.container,
        flex && styles.flex,
        !editable && styles.noEditable
      ]}
    >
      <Text type="body" color={colors.black}>
        {label ?? placeholder}
      </Text>

      <View style={styles.inputContainer}>
        <View style={styles.inputContainerInner}>
          <TextInput
            multiline={!!multilineProps}
            numberOfLines={multilineProps?.numberOfLines}
            style={inputStyle}
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor={colors.gray}
            keyboardType={keyboardType}
            autoCapitalize={resolvedAutoCapitalize}
            autoCorrect={resolvedAutoCorrect}
            autoComplete={resolvedAutoComplete}
            textContentType={resolvedTextContentType}
            secureTextEntry={password && !showPassword}
            editable={editable}
            allowFontScaling={false}
            onSubmitEditing={onSubmitEditing}
            returnKeyType={onSubmitEditing ? "done" : undefined}
            submitBehavior={onSubmitEditing ? "submit" : undefined}
          />
          {password && (
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              hitSlop={getHitSlop("small")}
            >
              <FontAwesome5
                name={showPassword ? "eye-slash" : "eye"}
                size={20}
                color={colors.gray}
              />
            </TouchableOpacity>
          )}
        </View>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6
  },
  flex: {
    flex: 1
  },
  input: {
    color: colors.black,
    flex: 1,
    fontFamily: "poppinsMediumItalic",
    fontSize: textStyles.body.fontSize,
    letterSpacing: 1,
    paddingVertical: 16,
    textTransform: "none"
  },
  inputContainer: {
    ...card.small,
    paddingHorizontal: 12
  },
  inputContainerInner: {
    alignItems: "center",
    flexDirection: "row"
  },
  noEditable: {
    opacity: 0.5
  }
});
