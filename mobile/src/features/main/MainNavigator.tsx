import { useState } from "react";

import {
  BottomTabBarProps,
  createBottomTabNavigator
} from "@react-navigation/bottom-tabs";

import { useNetwork } from "@/app/context/network/NetworkContext";
import { MainStackParamList } from "@/app/navigation";
import { withOnlineOnly } from "@/components/offline/withOnlineOnly";
import { PhotoBoothWithProvider } from "@/features/photo-booth/PhotoBoothWithProvider";

import { CalendarNavigator } from "../calendar/CalendarNavigator";
import { ContactsNavigator } from "../contacts/navigators/ContactsNavigator";
import { EventsNavigator } from "../events/EventsNavigator";
import { HomeNavigator } from "../home/HomeNavigator";
import { TabBar } from "./components/TabBar";

const Tab = createBottomTabNavigator<MainStackParamList>();

const OnlineHome = withOnlineOnly(HomeNavigator);
const OnlineContacts = withOnlineOnly(ContactsNavigator);
const OnlineEvents = withOnlineOnly(EventsNavigator);
const OnlineCalendar = withOnlineOnly(CalendarNavigator);

export function MainNavigator() {
  const { isOnline } = useNetwork();
  const [initialRouteName] = useState<keyof MainStackParamList>(
    isOnline ? "Home" : "PhotoBooth"
  );

  return (
    <Tab.Navigator
      initialRouteName={initialRouteName}
      tabBar={(props: BottomTabBarProps) => <TabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home" component={OnlineHome} options={{ lazy: true }} />
      <Tab.Screen
        name="Contacts"
        component={OnlineContacts}
        options={{ lazy: true }}
      />
      <Tab.Screen
        name="PhotoBooth"
        component={PhotoBoothWithProvider}
        options={{ lazy: false }}
      />
      <Tab.Screen
        name="Events"
        component={OnlineEvents}
        options={{ lazy: false }}
      />
      <Tab.Screen
        name="Calendar"
        component={OnlineCalendar}
        options={{ lazy: false }}
      />
    </Tab.Navigator>
  );
}
