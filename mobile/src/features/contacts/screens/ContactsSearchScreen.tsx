import { FirebaseAuthTypes, getAuth } from "@react-native-firebase/auth";
import { useTranslation } from "react-i18next";
import { ActivityIndicator } from "react-native-paper";

import { useEffect, useRef, useState } from "react";

import { StyleSheet, TextInput, View } from "react-native";

import { RouteProp } from "@react-navigation/native";

import { ContactsStackParamList } from "@/app/navigation";
import { Screen } from "@/components/screen/Screen";
import { EmptyStateContainer } from "@/components/views/EmptyStateContainer";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { ProfileButton } from "@/features/profile/components/ProfileButton";
import { trackContactsSearchPerformed } from "@/services/analytics/events";
import { userSearch } from "@/services/firebase/backend";
import { User } from "@/types/User";
import { log } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

import { ContactsSearch } from "../components/ContactsSearch";

interface ContactsSearchScreenProps {
  route: RouteProp<ContactsStackParamList, "ContactSearch">;
}

export function ContactsSearchScreen({ route }: ContactsSearchScreenProps) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const user = getAuth().currentUser;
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
      const users = await userSearch(search, user as FirebaseAuthTypes.User);
      setUsers(users);
      trackContactsSearchPerformed();
    } catch (error) {
      log(`Error Loading Users: ${error}`, "error");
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
      headerConfig={{
        type: "curvy",
        curvyHeaderProps: {
          title: t("contacts.shared.title"),
          subTitle: t("common.search"),
          color: colors.white,
          backgroundColor: colors.primary,
          icon: "search",
          backAction: true
        },
        backgroundColor: colors.primary
      }}
      nonScrollConfig={{
        paddingTop: 52
      }}
      nonScrollChildren={
        <ContactsSearch
          search={search}
          setSearch={setSearch}
          textInputRef={textInputRef}
        />
      }
    >
      <View style={styles.usersContainer}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text type="body">{t("contacts.search.searching")}</Text>
            <ActivityIndicator size="small" color={colors.secondary} />
          </View>
        ) : search.trim() ? (
          <View style={styles.usersList}>
            {users.length > 0 &&
              users.map((user: User) => (
                <ProfileButton key={user.uid} uid={user.uid} />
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
  loadingContainer: {
    alignItems: "center",
    gap: 12
  },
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
