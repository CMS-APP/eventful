import type { Metadata } from "next";

import { getServerT } from "@/lib/i18n/server";
import { NO_INDEX } from "@/lib/seo";
import { checkEventLink } from "@/services/firebase/firebaseFunctions";

import {
  type EventLinkDetails,
  EventResponseClient
} from "./EventResponseClient";
import { LEGACY_EVENT_NAME, cleanLinkText } from "./linkText";

export async function generateMetadata({
  params
}: {
  params: Promise<{ eventId: string }>;
}): Promise<Metadata> {
  const { eventId } = await params;
  const [data, t] = await Promise.all([checkEventLink(eventId), getServerT()]);

  const eventName =
    cleanLinkText(data?.eventName, LEGACY_EVENT_NAME) ||
    t("rsvp.meta.eventFallback");
  const hostName = data?.hostName as string | undefined;

  const title = t("rsvp.meta.title", { eventName });
  const description = hostName
    ? t("rsvp.meta.descriptionWithHost", { hostName })
    : t("rsvp.meta.description");

  const images = [{ url: "/og-image.png", width: 1200, height: 630 }];

  return {
    title: "Eventful | RSVP",
    description,
    openGraph: { title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
    robots: NO_INDEX
  };
}

export default async function EventResponsePage({
  params
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const data = await checkEventLink(eventId);
  const link: EventLinkDetails | null = data
    ? {
        hostId: data.userId ?? "",
        hostName: data.hostName ?? "",
        eventName: data.eventName,
        address: data.address,
        directions: data.directions,
        dateTime: data.dateTime ? { seconds: data.dateTime.seconds } : null,
        endDateTime: data.endDateTime
          ? { seconds: data.endDateTime.seconds }
          : null
      }
    : null;
  return <EventResponseClient eventId={eventId} link={link} />;
}
