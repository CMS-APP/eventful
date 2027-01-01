import {
  faBug,
  faCommentDots,
  faLightbulb,
  faTrash
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { User } from "firebase/auth";

import { useEffect, useState } from "react";

import { useToast } from "@/contexts/ToastContext";
import {
  type FeedbackItem,
  getAllFeedback,
  softDeleteFeedback
} from "@/features/admin/services/database";
import type { AdminUserResult } from "@/lib/adminUsers";
import { formatDateTime, formatTimeAgo } from "@/lib/dates";
import { getUserInitials } from "@/lib/initials";

import "./FeedbackList.css";

type Category = "bug" | "feature";
type Filter = "all" | Category;

const CATEGORIES = {
  bug: { label: "Bug", icon: faBug },
  feature: { label: "Feature", icon: faLightbulb }
} as const;

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "bug", label: "Bugs" },
  { key: "feature", label: "Features" }
];

function categoryOf(type: string): Category {
  return type === "Bug Report" ? "bug" : "feature";
}

export function FeedbackList({
  user,
  onOpenUser
}: {
  user: User;
  onOpenUser: (user: AdminUserResult) => void;
}) {
  const toast = useToast();
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showDeleted, setShowDeleted] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    async function fetchFeedback() {
      try {
        setFeedbackList(await getAllFeedback());
      } catch (error) {
        console.error("Error fetching feedback:", error);
        toast.error("Couldn't load feedback");
      } finally {
        setLoading(false);
      }
    }

    fetchFeedback();
  }, [toast]);

  async function handleDelete(item: FeedbackItem) {
    setDeletingId(item.id);
    try {
      await softDeleteFeedback(item.id, user.uid);
      setFeedbackList((prev) =>
        prev.map((entry) =>
          entry.id === item.id ? { ...entry, deleted: true } : entry
        )
      );
      toast.success("Feedback deleted");
    } catch (error) {
      console.error("Error deleting feedback:", error);
      toast.error("Couldn't delete the feedback. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return (
      <div className="chart-card-loading">
        <span className="chart-card-spinner" />
        <span>Loading feedback...</span>
      </div>
    );
  }

  const inScope = feedbackList.filter(({ deleted }) => showDeleted || !deleted);
  const counts: Record<Filter, number> = {
    all: inScope.length,
    bug: inScope.filter(({ type }) => categoryOf(type) === "bug").length,
    feature: inScope.filter(({ type }) => categoryOf(type) === "feature").length
  };
  const visible = inScope.filter(
    ({ type }) => filter === "all" || categoryOf(type) === filter
  );
  const deletedCount = feedbackList.filter(({ deleted }) => deleted).length;

  return (
    <div className="feedback">
      <div className="feedback-toolbar">
        <div className="feedback-filters">
          {FILTERS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              className={`feedback-filter${filter === key ? " is-active" : ""}`}
              onClick={() => setFilter(key)}
            >
              {label}
              <span className="feedback-filter-count">{counts[key]}</span>
            </button>
          ))}
        </div>

        <label className="feedback-toggle">
          <input
            type="checkbox"
            className="feedback-toggle-input"
            checked={showDeleted}
            onChange={(event) => setShowDeleted(event.target.checked)}
          />
          <span className="feedback-toggle-track">
            <span className="feedback-toggle-thumb" />
          </span>
          Show deleted ({deletedCount})
        </label>
      </div>

      {visible.length === 0 ? (
        <div className="feedback-empty">
          <FontAwesomeIcon
            icon={faCommentDots}
            className="feedback-empty-icon"
          />
          <p>Nothing here yet.</p>
        </div>
      ) : (
        <div className="feedback-list">
          {visible.map((item) => {
            const category = CATEGORIES[categoryOf(item.type)];
            return (
              <article
                key={item.id}
                className={`feedback-card${item.deleted ? " is-deleted" : ""}`}
              >
                <div className="feedback-card-sender">
                  <span className="feedback-avatar">
                    {getUserInitials(item.username, item.email) || "?"}
                  </span>
                  <div className="feedback-sender-text">
                    {item.userId ? (
                      <button
                        type="button"
                        className="feedback-username is-link"
                        title="Open in Users"
                        onClick={() =>
                          onOpenUser({
                            uid: item.userId!,
                            name: null,
                            username: item.username || null,
                            email: item.email || null
                          })
                        }
                      >
                        {item.username ? `@${item.username}` : "View user"}
                      </button>
                    ) : (
                      <span className="feedback-username">
                        {item.username ? `@${item.username}` : "Anonymous"}
                      </span>
                    )}
                    {item.email && (
                      <a
                        className="feedback-email"
                        href={`mailto:${item.email}`}
                      >
                        {item.email}
                      </a>
                    )}
                  </div>
                </div>

                <div className="feedback-card-body">
                  <div className="feedback-card-top">
                    <span
                      className={`feedback-type feedback-type--${categoryOf(item.type)}`}
                    >
                      <FontAwesomeIcon icon={category.icon} />
                      {category.label}
                    </span>
                    <time
                      className="feedback-date"
                      dateTime={item.timestamp}
                      title={formatDateTime(item.timestamp)}
                    >
                      {formatTimeAgo(item.timestamp)}
                    </time>
                    {item.deleted ? (
                      <span className="feedback-deleted-badge">Deleted</span>
                    ) : (
                      <button
                        type="button"
                        className="feedback-delete-btn"
                        onClick={() => handleDelete(item)}
                        disabled={deletingId === item.id}
                        title="Delete feedback"
                      >
                        {deletingId === item.id ? (
                          <span className="feedback-delete-spinner" />
                        ) : (
                          <FontAwesomeIcon icon={faTrash} />
                        )}
                      </button>
                    )}
                  </div>
                  <p className="feedback-message">{item.message.trim()}</p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
