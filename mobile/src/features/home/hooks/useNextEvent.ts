import { useSelector } from "react-redux";

import { useCallback, useRef, useState } from "react";

import { useFocusEffect } from "@react-navigation/native";

import { EventGuest, getEventGuestList } from "@/services/firebase/backend";
import { getAllEvents } from "@/services/firebase/event";
import { UserState } from "@/store/UserSlice";
import { Event } from "@/types/Event";
import { log } from "@/utils/logging";
import { isValidUserId } from "@/utils/userId";

export function useNextEvent(event: Event | null) {
  const [nextEvent, setNextEvent] = useState<Event | null>(null);
  const [percentageComplete, setPercentageComplete] = useState(0);
  const [accepted, setAccepted] = useState<EventGuest[]>([]);
  const [loading, setLoading] = useState(true);
  const hasLoadedOnce = useRef(false);
  const userId = useSelector((state: UserState) => state.uid);

  const calculatePercentageComplete = useCallback((event: Event) => {
    if (!event?.timelineList?.length) {
      return 0;
    }
    const total = event.timelineList.length;
    const complete = event.timelineList.filter(
      (value: boolean) => value
    ).length;
    return (complete / total) * 100;
  }, []);

  const fetchData = useCallback(async () => {
    if (!isValidUserId(userId)) {
      setLoading(false);
      return;
    }
    if (!hasLoadedOnce.current) setLoading(true);
    try {
      let nextEvent = event;
      if (!nextEvent) {
        const { upcomingEvents } = await getAllEvents(userId);
        nextEvent = upcomingEvents[0] || null;
      }
      setNextEvent(nextEvent);
      setPercentageComplete(calculatePercentageComplete(nextEvent));
      const guests = nextEvent ? await getEventGuestList(nextEvent.id) : [];
      setAccepted(guests.filter((guest) => guest.response === "accept"));
      hasLoadedOnce.current = true;
    } catch (error) {
      log(`Error loading next event: ${error}`, "error");
    } finally {
      setLoading(false);
    }
  }, [userId, event, calculatePercentageComplete]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  return { nextEvent, percentageComplete, accepted, loading };
}
