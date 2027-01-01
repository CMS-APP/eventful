"use client";

import { faApple, faGooglePlay } from "@fortawesome/free-brands-svg-icons";
import {
  faCamera,
  faDownload,
  faImages,
  faLink
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import JSZip from "jszip";
import Link from "next/link";

import { useEffect, useState } from "react";

import { Button } from "@/components/Button";
import { Loading } from "@/components/Loading";
import { useToast } from "@/contexts/ToastContext";
import { fetchGalleryInfo, parseGalleryId } from "@/features/gallery/api";
import { GalleryImageView } from "@/features/gallery/components/GalleryImageView";
import { GalleryImage, GalleryInfo } from "@/features/gallery/types";
import { APP_STORE_LINK, GOOGLE_PLAY_LINK } from "@/lib/appLinks";
import { formatGalleryDate } from "@/lib/dates";
import { useT } from "@/lib/i18n/I18nProvider";
import { getGalleryImages } from "@/services/firebase/firebaseFunctions";

import "./page.css";

export function GalleryClient({ galleryId }: { galleryId: string }) {
  const { t, language } = useT();
  const toast = useToast();
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [galleryInfo, setGalleryInfo] = useState<GalleryInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingImage, setDownloadingImage] = useState<string | null>(null);
  const [isDownloadingAll, setIsDownloadingAll] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);

  useEffect(() => {
    const parsed = parseGalleryId(galleryId);

    if (!parsed) {
      setError("gallery.invalidLink");
      setIsLoading(false);
      return;
    }

    getGallery(parsed.userId, parsed.eventId);
  }, [galleryId]);

  async function getGallery(userId: string, eventId: string) {
    try {
      setIsLoading(true);
      setError(null);

      const [images, info] = await Promise.all([
        getGalleryImages(userId, eventId),
        fetchGalleryInfo(userId, eventId)
      ]);

      setGalleryImages(images);
      setGalleryInfo(info);
    } catch (error) {
      console.error("Error loading gallery:", error);
      setError("gallery.loadFailed");
    } finally {
      setIsLoading(false);
    }
  }

  async function addImageToZip(zip: JSZip, image: GalleryImage) {
    try {
      const response = await fetch(image.url);
      if (!response.ok) return false;
      zip.file(image.name, await response.blob());
      return true;
    } catch {
      return false;
    }
  }

  async function downloadAllImages(images: GalleryImage[]) {
    setIsDownloadingAll(true);
    setDownloadProgress(0);

    try {
      const zip = new JSZip();
      const BATCH_SIZE = 6;
      let completed = 0;
      let added = 0;

      for (let i = 0; i < images.length; i += BATCH_SIZE) {
        const batch = images.slice(i, i + BATCH_SIZE);
        await Promise.all(
          batch.map(async (image) => {
            if (await addImageToZip(zip, image)) added += 1;
            completed += 1;
            setDownloadProgress((completed / images.length) * 100);
          })
        );
      }

      if (added === 0) {
        toast.error(t("gallery.downloadFailed"));
        return;
      }

      const content = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(content);
      const a = document.createElement("a");
      a.href = url;
      a.download = "gallery.zip";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      toast.error(t("gallery.downloadFailed"));
    } finally {
      setIsDownloadingAll(false);
      setDownloadProgress(0);
    }
  }

  async function shareGallery() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success(t("gallery.linkCopied"));
    } catch {
      toast.error(t("gallery.copyFailed"));
    }
  }

  if (isLoading) {
    return <Loading message={t("gallery.loading")} />;
  }

  if (error) {
    return (
      <main className="gallery-page">
        <div className="gallery-page-error">
          <p className="mb-4">{t(error)}</p>
          <Link href="/" className="text-[#FEBA12] hover:underline">
            {t("gallery.returnHome")}
          </Link>
        </div>
      </main>
    );
  }

  const hasImages = galleryImages.length > 0;
  const formattedDate = formatGalleryDate(galleryInfo?.date ?? null, language);

  return (
    <>
      {isDownloadingAll && (
        <Loading
          message={t("gallery.creatingZip", {
            progress: Math.round(downloadProgress)
          })}
        />
      )}
      <main className="gallery-page">
        <div className="gallery-page-banner">
          <div className="gallery-page-banner-inner">
            <div className="gallery-page-badge">
              <FontAwesomeIcon icon={faCamera} />
              <span>{t("gallery.badge")}</span>
            </div>

            <div className="gallery-page-heading-row">
              <div className="gallery-page-heading-text">
                <h1 className="gallery-page-title">
                  {galleryInfo?.eventTitle || t("gallery.titleFallback")}
                </h1>
                <div className="gallery-page-meta">
                  {[
                    formattedDate,
                    galleryInfo?.hostName &&
                      t("gallery.hostedBy", {
                        host: galleryInfo.hostName.toLocaleUpperCase(language)
                      }),
                    t("gallery.photoCount", { count: galleryImages.length })
                  ]
                    .filter(Boolean)
                    .map((item, index, all) => (
                      <span key={item}>
                        {item}
                        {index < all.length - 1 && (
                          <span className="gallery-page-meta-dot">·</span>
                        )}
                      </span>
                    ))}
                </div>
              </div>

              <div className="gallery-page-actions">
                <Button
                  variant="secondary"
                  icon={faDownload}
                  disabled={!hasImages}
                  loading={isDownloadingAll}
                  className="gallery-page-button"
                  onClick={() => downloadAllImages(galleryImages)}
                >
                  {t("gallery.downloadAll")}
                </Button>
                <Button
                  variant="muted"
                  icon={faLink}
                  className="gallery-page-button"
                  onClick={shareGallery}
                >
                  {t("gallery.share")}
                </Button>
              </div>
            </div>

            <div className="gallery-page-install">
              <div className="gallery-page-install-text">
                <p className="gallery-page-install-title">
                  {t("common.installTitle")}
                </p>
                <p className="gallery-page-install-subtitle">
                  {t("common.installSubtitle")}
                </p>
              </div>
              <div className="gallery-page-install-links">
                <a
                  href={APP_STORE_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gallery-page-install-link"
                >
                  <FontAwesomeIcon icon={faApple} />
                  App Store
                </a>
                <a
                  href={GOOGLE_PLAY_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gallery-page-install-link"
                >
                  <FontAwesomeIcon icon={faGooglePlay} />
                  Google Play
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="gallery-page-content">
          {!hasImages ? (
            <div className="gallery-page-empty">
              <FontAwesomeIcon
                icon={faImages}
                className="gallery-page-empty-icon"
              />
              <p className="gallery-page-empty-title">
                {t("gallery.emptyTitle")}
              </p>
              <p className="gallery-page-empty-subtitle">
                {t("gallery.emptySubtitle")}
              </p>
            </div>
          ) : (
            <div className="gallery-page-grid">
              {galleryImages.map((image, index) => (
                <GalleryImageView
                  key={image.fullPath}
                  url={image.url}
                  name={image.name}
                  timeCreated={image.timeCreated}
                  index={index}
                  downloadingImage={downloadingImage}
                  setDownloadingImage={setDownloadingImage}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
