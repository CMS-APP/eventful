import { Timestamp } from "@react-native-firebase/firestore";

import type { NotificationParams } from "@/services/notificationMessages";

export interface InAppNotification {
  id: string;
  body: string;
  eventId: string;
  read: boolean;
  senderId: string;
  subType: string;
  timestamp: Timestamp;
  title: string;
  userId: string;
  params?: NotificationParams;
}
