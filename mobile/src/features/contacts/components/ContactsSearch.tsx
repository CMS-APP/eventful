import { useTranslation } from "react-i18next";

import React, { useCallback } from "react";

import { StyleSheet, TextInput, TouchableOpacity, View } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { InputAccessory } from "@/design-system/components/inputs/InputAccessory";
import { Divider } from "@/design-system/components/layout/Divider";
import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { textStyles } from "@/design-system/tokens/text";

interface ContactsSearchProps {
  search?: string;
  setSearch?: (search: string) => void;
  buttonAction?: (() => void) | undefined;
  textInputRef?: React.RefObject<TextInput | null>;
  placeholder?: string;
  accessoryId?: string;
  showSeparator?: boolean;
  inset?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
}

export function ContactsSearch({
  search = "",
  setSearch = () => {},
  buttonAction = undefined,
  textInputRef = undefined,
  placeholder: placeholderProp,
  accessoryId = "contactSearchInput",
  showSeparator = true,
  inset = true,
  onFocus,
  onBlur
}: ContactsSearchProps) {
  const { t } = useTranslation();
  const placeholder = placeholderProp ?? t("contacts.search.placeholder");

  const renderSearch = useCallback(
    (disabled: boolean) => {
      return (
        <View
          style={[
            styles.searchContainer,
            buttonAction
              ? styles.searchContainerWithButton
              : inset
                ? styles.searchContainerWithoutButton
                : styles.searchContainerFullWidth
          ]}
        >
          <FontAwesome5 name="search" size={16} color={colors.darkGray} />
          {disabled ? (
            <Text type="body" style={styles.buttonLabel} color={colors.gray}>
              {placeholder}
            </Text>
          ) : (
            <>
              <TextInput
                ref={textInputRef}
                aria-disabled={disabled}
                style={styles.textInput}
                value={search}
                onChangeText={(text) => setSearch(text)}
                onFocus={onFocus}
                onBlur={onBlur}
                placeholder={placeholder}
                placeholderTextColor={colors.gray}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="off"
                spellCheck={false}
                textContentType="none"
                importantForAutofill="no"
                inputAccessoryViewID={accessoryId}
              />

              {search !== "" && (
                <TouchableOpacity
                  onPress={() => setSearch("")}
                  hitSlop={getHitSlop("small")}
                >
                  <FontAwesome5
                    name="times-circle"
                    size={16}
                    color={colors.black}
                  />
                </TouchableOpacity>
              )}

              <InputAccessory
                value={search}
                placeholder={placeholder}
                nativeID={accessoryId}
              />
            </>
          )}
        </View>
      );
    },
    [
      buttonAction,
      textInputRef,
      search,
      setSearch,
      placeholder,
      accessoryId,
      onFocus,
      onBlur,
      inset
    ]
  );

  const normalSearch = useCallback(() => {
    return (
      <View style={styles.searchContainerWrapper}>
        {renderSearch(false)}
        {showSeparator && <Divider color={colors.lightGray} />}
      </View>
    );
  }, [renderSearch, showSeparator]);

  const buttonSearch = useCallback(() => {
    return (
      <View style={styles.searchContainerWrapper}>
        <View style={styles.searchContainerWithoutButton}>
          <TouchableOpacity
            onPress={buttonAction}
            hitSlop={getHitSlop("small")}
          >
            {renderSearch(true)}
          </TouchableOpacity>
        </View>
        {showSeparator && <Divider color={colors.lightGray} />}
      </View>
    );
  }, [buttonAction, renderSearch, showSeparator]);

  return <View>{buttonAction ? buttonSearch() : normalSearch()}</View>;
}

const styles = StyleSheet.create({
  buttonLabel: {
    flex: 1,
    fontFamily: "poppinsMediumItalic",
    fontSize: textStyles.body.fontSize,
    letterSpacing: 1
  },
  searchContainer: {
    ...card.small,
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    minHeight: 52,
    paddingHorizontal: 12
  },
  searchContainerFullWidth: {
    marginHorizontal: 0
  },
  searchContainerWithButton: {
    marginHorizontal: 0
  },
  searchContainerWithoutButton: {
    marginHorizontal: 16
  },
  searchContainerWrapper: {
    gap: 12
  },
  textInput: {
    color: colors.black,
    flex: 1,
    fontFamily: "poppinsMediumItalic",
    fontSize: textStyles.body.fontSize,
    letterSpacing: 1,
    minHeight: 44,
    paddingVertical: 0,
    textAlignVertical: "center"
  }
});
