import type { Metadata } from "next";

import { fetchGalleryInfo, parseGalleryId } from "@/features/gallery/api";
import { getServerT } from "@/lib/i18n/server";
import { NO_INDEX } from "@/lib/seo";

import { GalleryClient } from "./GalleryClient";

export async function generateMetadata({
  params
}: {
  params: Promise<{ galleryId: string }>;
}): Promise<Metadata> {
  const { galleryId } = await params;
  const parsed = parseGalleryId(galleryId);

  const info = parsed
    ? await fetchGalleryInfo(parsed.userId, parsed.eventId)
    : null;

  const t = await getServerT();
  const title = info?.eventTitle
    ? t("gallery.metaTitle", { eventTitle: info.eventTitle })
    : t("gallery.metaTitleFallback");
  const description = info?.hostName
    ? t("gallery.metaDescription", { hostName: info.hostName })
    : t("gallery.metaDescriptionFallback");

  const images = [{ url: "/og-image.png", width: 1200, height: 630 }];

  return {
    title: "Eventful | Gallery",
    description,
    openGraph: { title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
    robots: NO_INDEX
  };
}

export default async function GalleryPage({
  params
}: {
  params: Promise<{ galleryId: string }>;
}) {
  const { galleryId } = await params;
  return <GalleryClient galleryId={galleryId} />;
}
