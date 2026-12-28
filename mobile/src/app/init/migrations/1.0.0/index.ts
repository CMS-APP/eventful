import { API_COLLECTIONS } from "@/services/api/constants";
import { getDocument } from "@/services/api/get";
import { setDocument } from "@/services/api/update";
import { getData, removeData } from "@/services/local/async";
import { Event } from "@/types/Event";

export async function convertLocalEventsToDatabase(userId: string) {
  const events = await getData("events");
  if (events && events.length > 0) {
    const eventPromises = events.map(async (event: Event) => {
      const eventDoc = await getDocument(API_COLLECTIONS.EVENT, event.id);
      if (!eventDoc) {
        const data = { ...event, userId };
        await setDocument(data, API_COLLECTIONS.EVENT, event.id);
      }
    });

    await Promise.all(eventPromises);
    await removeData("events");
  }
}
