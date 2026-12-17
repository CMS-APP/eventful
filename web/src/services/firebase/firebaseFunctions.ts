import { doc, getDoc } from "firebase/firestore";
import { getDownloadURL, getMetadata, listAll, ref } from "firebase/storage";

import { FIREBASE_STORAGE, FIRESTORE_DB } from "@/services/firebase/firebase";

export async function checkEventLink(eventLinkId: string) {
  try {
    const docRef = doc(FIRESTORE_DB, "eventLinks", eventLinkId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      console.log("FirebaseFunctions: Event Link Found", "debug");
      console.log(docSnap.data());
      return docSnap.data();
    } else {
      console.log("FirebaseFunctions: Event Link Not Found", "debug");
      return null;
    }
  } catch (error) {
    console.log(
      "FirebaseFunctions: Error getting event link details: " + error,
      "error"
    );
    return null;
  }
}

export async function getGalleryImages(userId: string, eventId: string) {
  try {
    const galleryRef = ref(FIREBASE_STORAGE, `gallery/${userId}/${eventId}`);

    const result = await listAll(galleryRef);

    const imagePromises = result.items.map(async (itemRef) => {
      const [downloadURL, metadata] = await Promise.all([
        getDownloadURL(itemRef),
        getMetadata(itemRef)
      ]);
      return {
        name: itemRef.name,
        url: downloadURL,
        fullPath: itemRef.fullPath,
        size: metadata.size || 0,
        timeCreated: metadata.timeCreated || null
      };
    });

    const images = await Promise.all(imagePromises);
    console.log(
      `Found ${images.length} images in gallery for user ${userId}, event ${eventId}`
    );

    return images;
  } catch (error) {
    console.error("Error getting gallery images:", error);
    throw error;
  }
}
