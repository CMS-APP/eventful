import { useTranslation } from "react-i18next";

import { ReactNode } from "react";

import { StyleSheet, TouchableOpacity, View } from "react-native";

import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";

interface ProfileCardProps {
  picture: ReactNode;
  name: string;
  username: string;
  email?: string;
  badge?: ReactNode;
  followers: number;
  following: number;
  onFollowersPress: () => void;
  onFollowingPress: () => void;
  children?: ReactNode;
}

export function ProfileCard({
  picture,
  name,
  username,
  email,
  badge,
  followers,
  following,
  onFollowersPress,
  onFollowingPress,
  children
}: ProfileCardProps) {
  const { t } = useTranslation();

  function renderStat(
    label: string,
    count: number,
    onPress: () => void,
    divider?: boolean
  ) {
    return (
      <TouchableOpacity
        onPress={onPress}
        hitSlop={getHitSlop("small")}
        style={[styles.stat, divider && styles.statDivider]}
      >
        <Text type="header" color={colors.primary}>
          {count}
        </Text>
        <Text type="caption" color={colors.primaryTint3}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.card}>
      {picture}

      <View style={styles.identity}>
        <Text type="header" color={colors.black} center>
          {name}
        </Text>
        <Text
          type="body"
          italic
          color={colors.primaryTint3}
          style={styles.noTransform}
        >
          @{username}
        </Text>
        {!!email && (
          <Text
            type="caption"
            italic
            color={colors.gray}
            style={styles.noTransform}
          >
            {email}
          </Text>
        )}
      </View>

      {badge}

      <View style={styles.stats}>
        {renderStat(t("profile.shared.followers"), followers, onFollowersPress)}
        {renderStat(
          t("profile.shared.following"),
          following,
          onFollowingPress,
          true
        )}
      </View>

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    ...card.medium,
    alignItems: "center",
    gap: 14,
    padding: 20
  },
  identity: {
    alignItems: "center",
    gap: 4
  },
  noTransform: {
    textTransform: "none"
  },
  stat: {
    alignItems: "center",
    flex: 1,
    gap: 2
  },
  statDivider: {
    borderLeftColor: colors.lightGray,
    borderLeftWidth: 1
  },
  stats: {
    alignSelf: "stretch",
    borderTopColor: colors.lightGray,
    borderTopWidth: 1,
    flexDirection: "row",
    paddingTop: 14
  }
});
