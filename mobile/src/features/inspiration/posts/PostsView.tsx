import { useTranslation } from "react-i18next";
import { ActivityIndicator } from "react-native-paper";

import { useCallback, useRef, useState } from "react";

import { StyleSheet, View } from "react-native";

import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { HomeStackParamList } from "@/app/navigation";
import { IconButton } from "@/design-system/components/buttons/IconButton";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { getPostsFromDatabase } from "@/services/firebase/inspiration";
import { Post } from "@/types/Post";

import { PostItem } from "./PostItem";

interface PostsViewProps {
  isAdmin: boolean;
}

export function PostsView({ isAdmin }: PostsViewProps) {
  const { t } = useTranslation();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const hasLoadedOnce = useRef(false);
  const navigation = useNavigation<StackNavigationProp<HomeStackParamList>>();

  const getPosts = useCallback(async () => {
    if (!hasLoadedOnce.current) setLoading(true);
    const posts = await getPostsFromDatabase();
    setPosts(posts || []);
    setLoading(false);
    hasLoadedOnce.current = true;
  }, []);

  useFocusEffect(
    useCallback(() => {
      getPosts();
    }, [getPosts])
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text type="header">{t("inspiration.posts.title")}</Text>
        {isAdmin && (
          <IconButton
            iconName="plus"
            onPress={() => navigation.navigate("CreatePost")}
            color={colors.white}
            size="small"
            marginBottom={0}
            marginTop={0}
          />
        )}
      </View>

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.secondary} />
        </View>
      )}

      {!loading && posts.length === 0 && (
        <Text type="subHeader" style={styles.noPostsText}>
          {t("inspiration.posts.empty")}
        </Text>
      )}

      {!loading && posts.map((post) => <PostItem key={post.id} post={post} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24
  },
  noPostsText: {
    textAlign: "center"
  }
});
