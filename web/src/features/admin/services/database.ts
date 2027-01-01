import {
  Timestamp,
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc
} from "firebase/firestore";

import { FIRESTORE_DB } from "@/services/firebase/firebase";

export interface FeedbackItem {
  id: string;
  message: string;
  email: string;
  type: string;
  username: string;
  userId: string | null;
  timestamp: string;
  deleted: boolean;
}

async function getFeedbackDocs() {
  const snapshot = await getDocs(
    query(collection(FIRESTORE_DB, "feedback"), orderBy("timestamp", "desc"))
  );
  return snapshot.docs;
}

export async function getAllFeedback(): Promise<FeedbackItem[]> {
  const docs = await getFeedbackDocs();
  return docs.map((feedbackDoc) => {
    const data = feedbackDoc.data();
    const timestamp = data.timestamp as Timestamp | undefined;
    return {
      id: feedbackDoc.id,
      message: data.message ?? "",
      email: data.email ?? "",
      type: data.type ?? "general",
      username: data.username ?? "",
      userId: data.userId ?? null,
      timestamp:
        timestamp?.toDate?.()?.toISOString?.() ?? new Date().toISOString(),
      deleted: data.deleted === true
    };
  });
}

export async function softDeleteFeedback(
  feedbackId: string,
  uid: string
): Promise<void> {
  await updateDoc(doc(FIRESTORE_DB, "feedback", feedbackId), {
    deleted: true,
    deletedAt: serverTimestamp(),
    deletedBy: uid
  });
}
