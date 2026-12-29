import { useEffect, useState } from "react";

import { EventGuest, getEventGuestList } from "@/services/firebase/backend";
import { logError } from "@/utils/logging";

export function useAcceptedGuests(eventId: string | undefined) {
  const [accepted, setAccepted] = useState<EventGuest[]>([]);

  useEffect(() => {
    if (!eventId) return;
    let cancelled = false;

    async function fetchAccepted(id: string) {
      try {
        const guests = await getEventGuestList(id);
        if (!cancelled) {
          setAccepted(guests.filter((guest) => guest.response === "accept"));
        }
      } catch (error) {
        logError("Error loading accepted guests", error);
      }
    }

    fetchAccepted(eventId);
    return () => {
      cancelled = true;
    };
  }, [eventId]);

  return accepted;
}
