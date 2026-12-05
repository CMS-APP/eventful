"use client";

import {
  faArrowLeft,
  faCommentDots,
  faEnvelope,
  faTag,
  faTrash,
  faUser
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";

import { useEffect, useState } from "react";

import { Loading } from "@/components/Loading";
import { UnauthorizedAccess } from "@/features/stats/components/UnauthorizedAccess";
import { useAdminGuard } from "@/features/stats/hooks/useAdminGuard";
import {
  type FeedbackItem,
  deleteFeedback,
  getAllFeedback
} from "@/features/stats/services/database";
import { formatDateTime } from "@/lib/dates";
import { useT } from "@/lib/i18n/I18nProvider";

import "./feedback.css";

const FEEDBACK_TYPE_KEYS: Record<string, string> = {
  "New Feature": "stats.feedback.typeNewFeature",
  "Bug Report": "stats.feedback.typeBugReport"
};

export default function FeedbackPage() {
  const { loading, isAdmin, checkingAdmin } = useAdminGuard();
  const { t, language } = useT();
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([]);
  const [loadingFeedback, setLoadingFeedback] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleDelete(id: string) {
    if (!confirm(t("stats.feedback.deleteConfirm"))) return;
    setDeletingId(id);
    try {
      await deleteFeedback(id);
      setFeedbackList((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      console.error("Error deleting feedback:", error);
      alert(t("stats.feedback.deleteFailed"));
    } finally {
      setDeletingId(null);
    }
  }

  useEffect(() => {
    if (!isAdmin || checkingAdmin) return;
    async function fetchFeedback() {
      setLoadingFeedback(true);
      try {
        const list = await getAllFeedback();
        setFeedbackList(list);
      } catch (error) {
        console.error("Error fetching feedback:", error);
      } finally {
        setLoadingFeedback(false);
      }
    }
    fetchFeedback();
  }, [isAdmin, checkingAdmin]);

  if (loading || checkingAdmin) {
    return <Loading />;
  }

  if (!isAdmin) {
    return (
      <UnauthorizedAccess
        title={t("stats.common.adminRequiredTitle")}
        message={t("stats.common.adminRequiredMessage")}
      />
    );
  }

  return (
    <>
      {loadingFeedback && <Loading message={t("stats.feedback.loading")} />}
      <main className="flex flex-1 flex-col p-4 md:p-10">
        <div className="feedback-page-container">
          <div className="feedback-page-header">
            <Link href="/stats" className="feedback-back-link">
              <FontAwesomeIcon icon={faArrowLeft} />
              <span>{t("stats.common.backToAdmin")}</span>
            </Link>
            <h1>{t("stats.feedback.title")}</h1>
            <p className="feedback-page-subtitle">
              {t("stats.feedback.subtitle")}
            </p>
          </div>

          {!loadingFeedback &&
            (feedbackList.length === 0 ? (
              <div className="feedback-empty">
                <FontAwesomeIcon
                  icon={faCommentDots}
                  className="feedback-empty-icon"
                />
                <p>{t("stats.feedback.empty")}</p>
              </div>
            ) : (
              <div className="feedback-list">
                {feedbackList.map((item) => (
                  <article key={item.id} className="feedback-card">
                    <div className="feedback-card-meta">
                      <span className="feedback-meta-item">
                        <FontAwesomeIcon icon={faUser} />
                        {item.username || t("stats.feedback.anonymous")}
                      </span>
                      <span className="feedback-meta-item">
                        <FontAwesomeIcon icon={faEnvelope} />
                        <a href={`mailto:${item.email}`}>{item.email}</a>
                      </span>
                      <span className="feedback-meta-item">
                        <FontAwesomeIcon icon={faTag} />
                        {FEEDBACK_TYPE_KEYS[item.type]
                          ? t(FEEDBACK_TYPE_KEYS[item.type])
                          : item.type}
                      </span>
                      <time
                        className="feedback-meta-item feedback-date"
                        dateTime={item.timestamp}
                      >
                        {formatDateTime(item.timestamp, language)}
                      </time>
                      <button
                        type="button"
                        className="feedback-delete-btn"
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId === item.id}
                        title={t("stats.feedback.deleteTitle")}
                      >
                        {deletingId === item.id ? (
                          <span className="feedback-delete-spinner" />
                        ) : (
                          <FontAwesomeIcon icon={faTrash} />
                        )}
                      </button>
                    </div>
                    <div className="feedback-card-message">{item.message}</div>
                  </article>
                ))}
              </div>
            ))}
        </div>
      </main>
    </>
  );
}
