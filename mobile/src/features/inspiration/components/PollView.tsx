import { useTranslation } from "react-i18next";
import { ActivityIndicator } from "react-native-paper";
import { useSelector } from "react-redux";

import { useCallback, useRef, useState } from "react";

import { StyleSheet, View } from "react-native";

import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { HomeStackParamList } from "@/app/navigation";
import { EmptyStateContainer } from "@/components/views/EmptyStateContainer";
import { IconButton } from "@/design-system/components/buttons/IconButton";
import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import {
  getPollInDatabase,
  getVoteForUserInDatabase,
  getVotesInDatabase
} from "@/services/firebase/inspiration";
import { UserState } from "@/store/UserSlice";
import { Poll } from "@/types/Poll";
import { PollVote } from "@/types/PollVote";

import { PollOptionView } from "./PollOptionView";

interface PollViewProps {
  isAdmin: boolean;
}

export function PollView({ isAdmin }: PollViewProps) {
  const { t } = useTranslation();
  const [poll, setPoll] = useState<Poll | null>(null);
  const [votes, setVotes] = useState<PollVote[]>([]);
  const [userVote, setUserVote] = useState<PollVote | null>(null);
  const [loading, setLoading] = useState(true);
  const hasLoadedOnce = useRef(false);
  const userId = useSelector((state: UserState) => state.uid);
  const navigation = useNavigation<StackNavigationProp<HomeStackParamList>>();

  const fetchPoll = useCallback(async () => {
    if (!hasLoadedOnce.current) setLoading(true);
    const poll = await getPollInDatabase();
    setPoll(poll);

    if (poll) {
      const votes = await getVotesInDatabase(poll);
      setVotes(votes);
      if (userId && userId !== "null") {
        const userVote = await getVoteForUserInDatabase(poll, userId);
        setUserVote(userVote as PollVote | null);
      }
    }
    setLoading(false);
    hasLoadedOnce.current = true;
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      fetchPoll();
    }, [fetchPoll])
  );

  const hasPoll = !!poll && poll.options.length > 0;

  if (!isAdmin && !hasPoll) return null;

  if (!loading && !hasPoll && !isAdmin) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text type="header" color={colors.black}>
          {t("inspiration.poll.title")}
        </Text>
        {isAdmin && (
          <IconButton
            icon="plus"
            onPress={() => navigation.navigate("CreatePoll")}
            color={colors.black}
          />
        )}
      </View>

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.secondary} />
        </View>
      )}

      {!loading && !hasPoll && (
        <EmptyStateContainer
          icon="poll"
          title={t("inspiration.poll.emptyTitle")}
          description={t("inspiration.poll.emptyDescription")}
        />
      )}

      {!loading && hasPoll && (
        <View style={styles.contentContainer}>
          <Text type="subHeader" color={colors.black}>
            {poll.title}
          </Text>
          <Text type="body" color={colors.black}>
            {poll.subtitle}
          </Text>

          <View style={styles.optionsContainer}>
            {poll?.options?.map((option: string, index: number) => (
              <PollOptionView
                key={`option-${option}-${index}`}
                poll={poll}
                votes={votes}
                setVotes={setVotes}
                option={option}
                userVote={userVote}
                setUserVote={setUserVote}
              />
            ))}

            <Text type="body" italic color={colors.gray}>
              {t("inspiration.poll.totalVotes", { count: votes.length })}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12
  },
  contentContainer: {
    padding: 20,
    ...card.medium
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
  optionsContainer: {
    gap: 12,
    marginTop: 8
  }
});
