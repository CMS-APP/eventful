import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDocs,
  orderBy,
  query
} from "firebase/firestore";

import { FIRESTORE_DB } from "@/services/firebase/firebase";

export interface FeedbackItem {
  id: string;
  message: string;
  email: string;
  type: string;
  username: string;
  timestamp: string;
}

export async function getAllFeedback(): Promise<FeedbackItem[]> {
  try {
    const feedbackRef = collection(FIRESTORE_DB, "feedback");
    const q = query(feedbackRef, orderBy("timestamp", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => {
      const data = doc.data();
      const timestamp = data.timestamp as Timestamp | undefined;
      return {
        id: doc.id,
        message: data.message ?? "",
        email: data.email ?? "",
        type: data.type ?? "general",
        username: data.username ?? "",
        timestamp:
          timestamp?.toDate?.()?.toISOString?.() ?? new Date().toISOString()
      };
    });
  } catch (error) {
    console.error("Error fetching feedback:", error);
    return [];
  }
}

export async function deleteFeedback(feedbackId: string): Promise<void> {
  const feedbackDoc = doc(FIRESTORE_DB, "feedback", feedbackId);
  await deleteDoc(feedbackDoc);
}

export async function getTotalEvent() {
  try {
    const eventsRef = collection(FIRESTORE_DB, "event");
    const snapshot = await getCountFromServer(eventsRef);
    return snapshot.data().count;
  } catch (error) {
    console.error("Error getting total event count:", error);
    return 0;
  }
}

export async function getTotalEventResponses() {
  try {
    const eventResponsesRef = collection(FIRESTORE_DB, "eventResponses");
    const snapshot = await getCountFromServer(eventResponsesRef);
    return snapshot.data().count;
  } catch (error) {
    console.error("Error getting total event response count:", error);
    return 0;
  }
}

export async function getTotalPhotoBoothConfigs() {
  try {
    const photoBoothConfigsRef = collection(FIRESTORE_DB, "photoBoothConfig");
    const snapshot = await getCountFromServer(photoBoothConfigsRef);
    return snapshot.data().count;
  } catch (error) {
    console.error("Error getting total photo booth config count:", error);
    return 0;
  }
}
