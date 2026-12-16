import {
  FirebaseFirestoreTypes,
  collection,
  onSnapshot,
  query,
  where
} from "@react-native-firebase/firestore";

import { FIREBASE_AUTH, FIRESTORE_DB } from "@/app/init/firebase";
import { API_COLLECTIONS } from "@/services/api/constants";
import { deleteDocument } from "@/services/api/delete";
import { getDocumentsByQuery } from "@/services/api/get";
import { createNotification } from "@/services/firebase/backend";
import { InAppNotification } from "@/types/InAppNotification";

export function listenToFollowNotifications(
  userId: string,
  callback: (notifications: InAppNotification[]) => void
) {
  const notificationCollection = collection(FIRESTORE_DB, "notifications");

  const notificationQuery = query(
    notificationCollection,
    where("userId", "==", userId),
    where("type", "==", "follow")
  );

  return onSnapshot(
    notificationQuery,
    (snapshot: FirebaseFirestoreTypes.QuerySnapshot) => {
      const notifications = snapshot?.docs?.map(
        (doc: FirebaseFirestoreTypes.QueryDocumentSnapshot) => ({
          id: doc.id,
          ...doc.data()
        })
      ) as InAppNotification[];

      notifications?.sort(
        (a, b) =>
          b.timestamp.toDate().getTime() - a.timestamp.toDate().getTime()
      );
      callback(notifications);
    }
  );
}

export function listenToUpdateNotifications(
  userId: string,
  callback: (notifications: InAppNotification[]) => void
) {
  const notificationCollection = collection(FIRESTORE_DB, "notifications");

  const notificationQuery = query(
    notificationCollection,
    where("userId", "==", userId),
    where("type", "==", "update")
  );

  return onSnapshot(
    notificationQuery,
    (snapshot: FirebaseFirestoreTypes.QuerySnapshot) => {
      const notifications = snapshot?.docs?.map(
        (doc: FirebaseFirestoreTypes.QueryDocumentSnapshot) => ({
          id: doc?.id,
          ...doc?.data()
        })
      ) as InAppNotification[];

      notifications?.sort(
        (a, b) =>
          b.timestamp.toDate().getTime() - a.timestamp.toDate().getTime()
      );
      callback(notifications ?? []);
    }
  );
}

export async function createUpdateNotification(
  userId: string,
  eventId: string,
  subType: "invite" | "response"
): Promise<void> {
  const user = FIREBASE_AUTH.currentUser;
  if (!user) {
    return;
  }
  await createNotification(user, { userId, eventId, subType });
}

export async function deleteUpdateNotification(
  senderId: string,
  userId: string,
  eventId: string
): Promise<void> {
  const notifications = await getDocumentsByQuery(
    [
      where("senderId", "==", senderId),
      where("userId", "==", userId),
      where("eventId", "==", eventId)
    ],
    API_COLLECTIONS.NOTIFICATIONS
  );
  if (notifications.length > 0) {
    await deleteDocument(API_COLLECTIONS.NOTIFICATIONS, notifications[0]?.id);
  }
}
