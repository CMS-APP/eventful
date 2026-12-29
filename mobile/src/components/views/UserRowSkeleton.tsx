import { StyleSheet, View } from "react-native";

import { Skeleton } from "@/design-system/components/feedback/Skeleton";
import { card } from "@/design-system/tokens/card";
import { padding } from "@/design-system/tokens/padding";

interface UserRowSkeletonProps {
  pictureSize?: number;
}

export function UserRowSkeleton({ pictureSize = 40 }: UserRowSkeletonProps) {
  return (
    <View style={[padding.mediumWidget, styles.container]}>
      <Skeleton
        width={pictureSize}
        height={pictureSize}
        borderRadius={pictureSize / 2}
      />
      <View style={styles.text}>
        <Skeleton width={120} height={12} borderRadius={6} />
        <Skeleton width={80} height={12} borderRadius={6} />
      </View>
      <Skeleton width={96} height={40} borderRadius={12} />
    </View>
  );
}

export function UserRowSkeletonList({
  count = 6,
  pictureSize
}: UserRowSkeletonProps & { count?: number }) {
  return (
    <View style={styles.list}>
      {Array.from({ length: count }, (_, index) => (
        <UserRowSkeleton key={index} pictureSize={pictureSize} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...card.small,
    alignSelf: "stretch",
    flexDirection: "row",
    gap: 12
  },
  list: {
    alignSelf: "stretch",
    gap: 12
  },
  text: {
    flex: 1,
    gap: 8
  }
});
