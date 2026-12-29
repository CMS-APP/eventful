import { useSelector } from "react-redux";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useFocusEffect } from "@react-navigation/native";

import { userSearch } from "@/services/firebase/backend";
import { getInvitedGuests } from "@/services/firebase/invite";
import {
  UserWithFollowState,
  getUserFollowing,
  getUsersFromFollowing,
  getUsersWithFollowState
} from "@/services/firebase/user";
import { UserState } from "@/store/UserSlice";
import { Event } from "@/types/Event";
import { User } from "@/types/User";
import { UserInvite } from "@/types/UserInvite";
import { logError } from "@/utils/logging";
import { isValidUserId } from "@/utils/userId";

const SEARCH_DEBOUNCE_MS = 500;

export interface InviteGuest {
  user: User;
  invited: boolean;
  inviteId: string | null;
}

export function useEventInviteFollowing(event: Event) {
  const [guests, setGuests] = useState<InviteGuest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState<UserWithFollowState[]>([]);
  const [searching, setSearching] = useState(false);
  const [prevSearch, setPrevSearch] = useState(search);
  const userId = useSelector((state: UserState) => state.uid);

  if (search !== prevSearch) {
    setPrevSearch(search);
    setSearching(search.trim() !== "");
    if (!search.trim()) setSearchResults([]);
  }

  useEffect(() => {
    const query = search.trim();
    if (!query) return;

    let cancelled = false;
    const timeout = setTimeout(async () => {
      try {
        const users: User[] = await userSearch(query);
        const results = await getUsersWithFollowState(userId, users);
        if (!cancelled) setSearchResults(results);
      } catch (error) {
        logError("Error searching users to invite", error);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [search, userId]);

  const fetchData = useCallback(async () => {
    if (!isValidUserId(userId)) {
      setLoading(false);
      return;
    }

    const [invitedGuests, userFollowing] = await Promise.all([
      getInvitedGuests(event, userId),
      getUserFollowing(userId)
    ]);
    const invitedUserIds = new Set(
      invitedGuests.map(({ user }: UserInvite) => user.uid)
    );

    const followingUsers = await getUsersFromFollowing(
      userFollowing,
      "Following"
    );
    const nonInvitedUsers = followingUsers.filter(
      (user: User) => !invitedUserIds.has(user.uid)
    );

    const allGuests: InviteGuest[] = [
      ...invitedGuests.map(({ user, invite }: UserInvite) => ({
        user,
        invited: true,
        inviteId: invite.id
      })),
      ...nonInvitedUsers.map((user: User) => ({
        user,
        invited: false,
        inviteId: null
      }))
    ].sort((a, b) => a.user.name.localeCompare(b.user.name));

    setGuests(allGuests);
    setLoading(false);
  }, [userId, event]);

  const filteredGuests = useMemo(() => {
    const lowercasedSearch = search.trim().toLowerCase();
    if (!lowercasedSearch) {
      return guests;
    }
    return guests.filter(
      ({ user }) =>
        user.username.includes(lowercasedSearch) ||
        (user.searchName?.includes(lowercasedSearch) ?? false)
    );
  }, [search, guests]);

  const otherUsers = useMemo(() => {
    const guestIds = new Set(guests.map(({ user }) => user.uid));
    return searchResults.filter(
      ({ user }) => user.uid !== userId && !guestIds.has(user.uid)
    );
  }, [searchResults, guests, userId]);

  const refreshInvites = useCallback(() => {
    fetchData();
  }, [fetchData]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  return {
    guests: filteredGuests,
    otherUsers,
    loading,
    searching,
    search,
    setSearch,
    refreshInvites
  };
}
