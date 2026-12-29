import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { EventInviteStackParamList } from "@/app/navigation";
import { Invite } from "@/types/Invite";
import { User } from "@/types/User";
import { haptics } from "@/utils/haptics";

import { GuestRow } from "./GuestRow";

interface EventGuestListInvitedItemProps {
  user: User;
  invite: Invite;
}

export function EventGuestListInvitedItem({
  user,
  invite
}: EventGuestListInvitedItemProps) {
  const navigation =
    useNavigation<NativeStackNavigationProp<EventInviteStackParamList>>();

  return (
    <GuestRow
      name={user.name}
      username={user.username}
      uid={user.uid}
      response={invite.response}
      onPress={() => {
        haptics.soft();
        navigation.navigate("Profile", {
          screen: "ProfileView",
          params: { user }
        });
      }}
    />
  );
}
