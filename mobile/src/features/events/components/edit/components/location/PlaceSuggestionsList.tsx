import { useTranslation } from "react-i18next";

import { ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { TextButton } from "@/design-system/components/buttons/TextButton";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { PlaceSuggestion } from "@/services/firebase/backend";

interface PlaceSuggestionsListProps {
  suggestions: PlaceSuggestion[];
  onSelect: (suggestion: PlaceSuggestion) => void;
  onClose: () => void;
}

export function PlaceSuggestionsList({
  suggestions,
  onSelect,
  onClose
}: PlaceSuggestionsListProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.resultsContainer}>
      <View style={styles.resultsList}>
        <ScrollView>
          {suggestions.length === 0 ? (
            <View style={styles.emptyState}>
              <FontAwesome5 name="search" size={24} color={colors.black} />
              <Text type="subHeader" color={colors.black} center>
                {t("events.location.noResultsTitle")}
              </Text>
              <Text type="body" color={colors.gray} center>
                {t("events.location.noResultsDescription")}
              </Text>
            </View>
          ) : (
            <View style={styles.resultsListContainer}>
              {suggestions.map((suggestion) => (
                <TouchableOpacity
                  key={suggestion.placeId}
                  style={styles.resultItem}
                  onPress={() => onSelect(suggestion)}
                  hitSlop={getHitSlop("small")}
                >
                  <Text type="body" color={colors.black}>
                    {suggestion.mainText ?? suggestion.text}
                  </Text>
                  {suggestion.secondaryText && (
                    <Text type="body" color={colors.gray}>
                      {suggestion.secondaryText}
                    </Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>
      </View>

      <TextButton
        text={t("events.location.closeResults")}
        textColor={colors.primary}
        textAlign="center"
        type="body"
        onPress={() => onClose()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  emptyState: {
    alignItems: "center",
    gap: 4,
    paddingVertical: 24
  },
  resultItem: {
    alignItems: "center",
    backgroundColor: colors.lightGray + "40",
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 12
  },
  resultsContainer: {
    gap: 8
  },
  resultsList: {
    backgroundColor: colors.white,
    borderColor: colors.lightGray,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
    height: 200,
    paddingVertical: 4
  },
  resultsListContainer: {
    gap: 4,
    marginHorizontal: 4
  }
});
