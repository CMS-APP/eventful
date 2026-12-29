import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useEffect, useRef, useState } from "react";

import { StyleSheet, TextInput, View } from "react-native";

import { RouteProp } from "@react-navigation/native";

import { ContactsStackParamList } from "@/app/navigation";
import { RootHeader } from "@/components/screen/RootHeader";
import { Screen } from "@/components/screen/Screen";
import { EmptyStateContainer } from "@/components/views/EmptyStateContainer";
import { UserRowSkeletonList } from "@/components/views/UserRowSkeleton";
import { Text } from "@/design-system/components/text/Text";
import { ProfileButton } from "@/features/profile/components/ProfileButton";
import { trackContactsSearchPerformed } from "@/services/analytics/events";
import { userSearch } from "@/services/firebase/backend";
import {
  UserWithFollowState,
  getUsersWithFollowState
} from "@/services/firebase/user";
import { UserState } from "@/store/UserSlice";
import { logError } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

import { ContactsSearch } from "../components/ContactsSearch";

interface ContactsSearchScreenProps {
  route: RouteProp<ContactsStackParamList, "ContactSearch">;
}

export function ContactsSearchScreen({ route }: ContactsSearchScreenProps) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const userId = useSelector((state: UserState) => state.uid);
  const [users, setUsers] = useState<UserWithFollowState[]>([]);
  const [loading, setLoading] = useState(false);
  const textInputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (route.params?.open) {
      setTimeout(() => {
        textInputRef.current?.focus();
      }, 100);
    }
  }, [route.params]);

  async function getUsers() {
    try {
      const users = await userSearch(search);
      setUsers(await getUsersWithFollowState(userId, users));
      trackContactsSearchPerformed();
    } catch (error) {
      logError("Error Loading Users", error);
      showErrorToast(t("contacts.search.loadUsersError"));
    } finally {
      setLoading(false);
    }
  }

  const [prevSearch, setPrevSearch] = useState(search);
  if (search !== prevSearch) {
    setPrevSearch(search);
    if (!search.trim()) {
      setUsers([]);
      setLoading(false);
    } else {
      setLoading(true);
    }
  }

  useEffect(() => {
    if (!search.trim()) return;

    const debounceTimeout = setTimeout(() => {
      getUsers();
    }, 500);

    return () => clearTimeout(debounceTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  return (
    <Screen
      header={
        <RootHeader
          title={t("contacts.shared.title")}
          subTitle={t("common.search")}
          icon="search"
          accountButton={true}
          back={true}
        />
      }
    >
      <ContactsSearch
        search={search}
        setSearch={setSearch}
        textInputRef={textInputRef}
      />
      <View style={styles.usersContainer}>
        {loading ? (
          <UserRowSkeletonList />
        ) : search.trim() ? (
          <View style={styles.usersList}>
            {users.length > 0 &&
              users.map(({ user, followState }) => (
                <ProfileButton
                  key={user.uid}
                  user={user}
                  followState={followState}
                />
              ))}
            {users.length === 0 && (
              <View style={styles.noUsersContainer}>
                <Text type="subHeader">
                  {t("contacts.search.noResultsTitle")}
                </Text>
                <Text type="body">
                  {t("contacts.search.noResultsDescription")}
                </Text>
              </View>
            )}
          </View>
        ) : (
          <EmptyStateContainer
            title={t("contacts.search.emptyTitle")}
            description={t("contacts.search.emptyDescription")}
            icon="search"
          />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  noUsersContainer: {
    alignItems: "center",
    marginTop: 12
  },
  usersContainer: {
    marginTop: 12,
    paddingHorizontal: 16
  },
  usersList: {
    gap: 12
  }
});
