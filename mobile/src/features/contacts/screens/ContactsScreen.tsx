import { useTranslation } from "react-i18next";

import { StackNavigationProp } from "@react-navigation/stack";

import { AllStackParamList, ContactsStackParamList } from "@/app/navigation";
import { RootHeader } from "@/components/screen/RootHeader";
import { Screen } from "@/components/screen/Screen";
import { haptics } from "@/utils/haptics";

import { ContactsInviteInfo } from "../components/ContactsInviteInfo";
import { ContactsSearch } from "../components/ContactsSearch";
import { SuggestedFollows } from "../components/SuggestedFollows";

interface ContactsScreenProps {
  navigation: StackNavigationProp<AllStackParamList>;
}

export function ContactsScreen({ navigation }: ContactsScreenProps) {
  const { t } = useTranslation();
  function openSearch() {
    haptics.soft();
    (navigation as StackNavigationProp<ContactsStackParamList>).navigate(
      "ContactSearch",
      {
        open: true
      }
    );
  }

  return (
    <Screen
      header={
        <RootHeader
          title={t("contacts.shared.title")}
          accountButton={true}
          icon="users"
        />
      }
    >
      <ContactsSearch buttonAction={openSearch} showSeparator={true} />
      <SuggestedFollows />
      <ContactsInviteInfo />
    </Screen>
  );
}
