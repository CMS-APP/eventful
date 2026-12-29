import { Linking, Platform } from "react-native";

import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";

import { textFormatter } from "@/design-system/tokens/fonts";
import i18n from "@/locale/i18n";
import { Event } from "@/types/Event";
import { showOptionsAlert } from "@/utils/alertModal";
import { parseDatabaseDate } from "@/utils/date";
import { logError } from "@/utils/logging";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true
  })
});

export async function getExpoToken() {
  const projectId =
    Constants?.expoConfig?.extra?.eas?.projectId ??
    Constants?.easConfig?.projectId;
  if (!projectId) {
    return null;
  }
  return (
    await Notifications.getExpoPushTokenAsync({
      projectId
    })
  ).data;
}

export async function hasAcceptedNotifications() {
  const { status } = await Notifications.getPermissionsAsync();
  return status === "granted";
}

export async function registerForPushNotificationsAsync() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("myNotificationChannel", {
      name: i18n.t("services.pushNotifications.androidChannelName"),
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C"
    });
  }

  if (!Device || !Device.isDevice) {
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== "granted") {
    showOptionsAlert(
      i18n.t("services.pushNotifications.permissionDeniedTitle"),
      i18n.t("services.pushNotifications.permissionDeniedMessage"),
      [
        { text: i18n.t("common.cancel"), style: "cancel" },
        {
          text: i18n.t("services.pushNotifications.openSettings"),
          onPress: () => Linking.openSettings()
        }
      ]
    );
    return null;
  } else {
    return await getExpoToken();
  }
}

async function scheduleLocalNotification(
  title: string,
  body: string,
  seconds: number,
  data: any,
  identifier?: string
) {
  const trigger: Notifications.DateTriggerInput = {
    type: Notifications.SchedulableTriggerInputTypes.DATE,
    date: new Date(Date.now() + seconds * 1000)
  };

  return await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: "default",
      data
    },
    trigger,
    identifier
  });
}

export async function clearNotifications() {
  await Notifications.dismissAllNotificationsAsync();
}

async function cancelAllScheduledNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

async function cancelNotificationsForEvent(eventId: string) {
  if (!eventId) return;

  const scheduledNotifications =
    await Notifications.getAllScheduledNotificationsAsync();

  const eventNotificationIds = scheduledNotifications
    .filter((notification) => {
      return notification.identifier?.startsWith(`event-${eventId}-`);
    })
    .map((notification) => notification.identifier)
    .filter((id): id is string => id !== undefined);

  if (eventNotificationIds.length > 0) {
    await Promise.all(
      eventNotificationIds.map((id) =>
        Notifications.cancelScheduledNotificationAsync(id)
      )
    );
  }
}

export async function createNotificationsForEvents(upcomingEvents: Event[]) {
  await cancelAllScheduledNotifications();

  if (upcomingEvents.length > 0) {
    for (const event of upcomingEvents) {
      await createNotificationForEvent(event);
    }
  }
}

export async function updateNotificationsForEvent(event: Event) {
  await cancelNotificationsForEvent(event.id || "");
  await createNotificationForEvent(event);
}

async function scheduleToDoShoppingNotification(event: Event, seconds: number) {
  const toDoList = event.toDoList;
  const shoppingList = event.shoppingList;

  const toDoItems = toDoList.filter((item) => item.complete === false);
  const shoppingItems = shoppingList.filter((item) => item.complete === false);

  if (toDoItems.length > 0 || shoppingItems.length > 0) {
    const title = i18n.t("services.pushNotifications.oneWeekTitle", {
      eventName: textFormatter(
        event.name.trim(),
        50,
        i18n.t("services.notifications.eventFallback")
      )
    });

    const bodyLines: string[] = [];
    if (toDoItems.length > 0) {
      bodyLines.push(
        i18n.t("services.pushNotifications.toDoRemaining", {
          count: toDoItems.length
        })
      );
    }

    if (shoppingItems.length > 0) {
      bodyLines.push(
        i18n.t("services.pushNotifications.shoppingRemaining", {
          count: shoppingItems.length
        })
      );
    }
    const body = bodyLines.join("\n");

    const data = {
      screen: "EventEdit",
      params: { event }
    };

    const identifier = `event-${event.id}-week`;
    await scheduleLocalNotification(title, body, seconds, data, identifier);
    return true;
  }
  return false;
}

export async function createNotificationForEvent(event: Event) {
  if (!(await hasAcceptedNotifications())) {
    return;
  }

  const reminders = [
    {
      messageKey: "services.pushNotifications.reminderOneHour",
      hours: 1,
      type: "hour"
    },
    {
      messageKey: "services.pushNotifications.reminderTomorrow",
      days: 1,
      type: "day"
    },
    {
      messageKey: "services.pushNotifications.reminderOneWeek",
      days: 7,
      type: "week"
    }
  ];

  const data = {
    screen: "EventEdit",
    params: { event }
  };

  for (const reminder of reminders) {
    const date = parseDatabaseDate(event.date);
    if (reminder.days) {
      date.setDate(date.getDate() - reminder.days);
    } else if (reminder.hours) {
      date.setHours(date.getHours() - reminder.hours);
    }

    const seconds = Math.floor((date.getTime() - new Date().getTime()) / 1000);
    if (seconds <= 0) {
      continue;
    }

    try {
      let sent = false;
      if (reminder.type === "week") {
        sent = await scheduleToDoShoppingNotification(event, seconds);
      }

      if (!sent) {
        const identifier = `event-${event.id}-${reminder.type}`;
        await scheduleLocalNotification(
          i18n.t("services.pushNotifications.reminderTitle"),
          i18n.t(reminder.messageKey, {
            eventName: textFormatter(
              event.name.trim(),
              50,
              i18n.t("services.pushNotifications.reminderEventFallback")
            )
          }),
          seconds,
          data,
          identifier
        );
      }
    } catch (error) {
      logError(`Error scheduling ${reminder.type} reminder`, error);
    }
  }
}
