import { faAndroid, faApple } from "@fortawesome/free-brands-svg-icons";
import {
  faArrowLeft,
  faCalendarDays,
  faCamera,
  faCircleCheck,
  faCommentDots,
  faCopy,
  faCrown,
  faGlobe,
  faKey,
  faMobileScreen,
  faTriangleExclamation,
  faUsers
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { User } from "firebase/auth";

import { useEffect, useState } from "react";

import { Button } from "@/components/Button";
import { useToast } from "@/contexts/ToastContext";
import {
  type AdminUserDetail,
  type AdminUserResult,
  type AdminUserSubscription,
  getAdminUserDetail
} from "@/lib/adminUsers";
import { formatNumber } from "@/lib/currency";
import { formatTimeAgo } from "@/lib/dates";
import { getUserInitials } from "@/lib/initials";

const LANGUAGES: Record<string, string> = {
  en: "English",
  fr: "French",
  de: "German"
};

const PROVIDERS: Record<string, string> = {
  password: "Email",
  "google.com": "Google",
  "apple.com": "Apple"
};

const STORES: Record<string, string> = {
  app_store: "App Store",
  play_store: "Google Play",
  stripe: "Stripe",
  amazon: "Amazon",
  promotional: "Promotional"
};

const STATUSES: Record<string, { label: string; tone: string }> = {
  trialing: { label: "Trial", tone: "is-active" },
  active: { label: "Active", tone: "is-active" },
  in_grace_period: { label: "Grace period", tone: "is-warning" },
  in_billing_retry: { label: "Billing issue", tone: "is-problem" },
  paused: { label: "Paused", tone: "is-muted" },
  expired: { label: "Expired", tone: "is-muted" }
};

export function displayName(user: AdminUserResult) {
  return user.name || user.username || user.email || "Unnamed user";
}

export function initials(user: AdminUserResult) {
  return (
    getUserInitials(user.name ?? undefined, user.email ?? undefined) || "?"
  );
}

function formatDate(iso: string | null) {
  if (!iso) return "Unknown";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function isBelow(version: string | null, minimum: string | null) {
  if (!version || !minimum) return false;
  const a = version.split(".").map(Number);
  const b = minimum.split(".").map(Number);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) < (b[i] || 0);
  }
  return false;
}

function subscriptionStatus(subscription: AdminUserSubscription) {
  const known = STATUSES[subscription.status ?? ""];
  if (subscription.status === "active" && !subscription.willRenew) {
    return { label: "Cancelled", tone: "is-muted" };
  }
  return known ?? { label: subscription.status ?? "Unknown", tone: "is-muted" };
}

function SubscriptionSection({ detail }: { detail: AdminUserDetail }) {
  const { subscription } = detail;

  if (detail.subscriptionUnavailable) {
    return (
      <div className="users-section">
        <h4 className="users-section-title">Subscription</h4>
        <p className="users-muted">
          Couldn&apos;t reach RevenueCat. Try again in a moment.
        </p>
      </div>
    );
  }

  if (!subscription) {
    return (
      <div className="users-section">
        <h4 className="users-section-title">Subscription</h4>
        <p className="users-muted">Free plan, never subscribed.</p>
      </div>
    );
  }

  const status = subscriptionStatus(subscription);
  const ending = !subscription.willRenew || !subscription.givesAccess;

  return (
    <div className="users-section">
      <div className="users-section-header">
        <h4 className="users-section-title">Subscription</h4>
        <span className={`users-status ${status.tone}`}>{status.label}</span>
      </div>

      {subscription.status === "in_billing_retry" && (
        <p className="users-callout">
          <FontAwesomeIcon icon={faTriangleExclamation} />
          The last renewal payment failed and the store is retrying.
          {subscription.givesAccess
            ? " They still have premium access for now."
            : " Premium access is paused until payment goes through."}
        </p>
      )}

      {subscription.environment === "sandbox" && (
        <p className="users-callout is-info">
          This is a sandbox (test) purchase, not a real payment.
        </p>
      )}

      <dl className="users-facts">
        <div>
          <dt>Plan</dt>
          <dd>
            {[subscription.product, subscription.period]
              .filter(Boolean)
              .join(", ") || "Premium"}
          </dd>
        </div>
        <div>
          <dt>Store</dt>
          <dd>
            {STORES[subscription.store ?? ""] ?? subscription.store ?? "-"}
          </dd>
        </div>
        <div>
          <dt>Subscriber since</dt>
          <dd>{formatDate(subscription.startedAt)}</dd>
        </div>
        <div>
          <dt>
            {ending
              ? subscription.givesAccess
                ? "Access ends"
                : "Ended"
              : "Renews"}
          </dt>
          <dd>{formatDate(subscription.periodEndsAt)}</dd>
        </div>
      </dl>
    </div>
  );
}

function PlanChip({ detail }: { detail: AdminUserDetail }) {
  const { subscription } = detail;
  if (!subscription?.givesAccess) {
    return <span className="users-chip">Free</span>;
  }
  const problem = subscription.status === "in_billing_retry";
  return (
    <span className={`users-chip ${problem ? "is-problem" : "is-premium"}`}>
      <FontAwesomeIcon icon={problem ? faTriangleExclamation : faCrown} />
      Premium
    </span>
  );
}

function DetailBody({
  detail,
  onViewFeedback
}: {
  detail: AdminUserDetail;
  onViewFeedback: () => void;
}) {
  const { device } = detail;
  const platform = device?.platform;
  const minimum =
    platform === "ios" || platform === "android"
      ? detail.minimumVersions[platform]
      : null;
  const outdated = isBelow(device?.appVersion ?? null, minimum);

  return (
    <>
      <div className="users-chips">
        <PlanChip detail={detail} />
        {platform && (
          <span className="users-chip">
            <FontAwesomeIcon icon={platform === "ios" ? faApple : faAndroid} />
            {platform === "ios" ? "iOS" : "Android"}
            {device?.osVersion ? ` ${device.osVersion}` : ""}
          </span>
        )}
        {device?.appVersion && (
          <span className={`users-chip${outdated ? " is-warning" : ""}`}>
            <FontAwesomeIcon icon={faMobileScreen} />
            App {device.appVersion}
            {outdated && ` (below minimum ${minimum})`}
          </span>
        )}
        {device?.language && (
          <span className="users-chip">
            <FontAwesomeIcon icon={faGlobe} />
            {LANGUAGES[device.language] ?? device.language}
          </span>
        )}
        {detail.providers.map((provider) => (
          <span className="users-chip" key={provider}>
            <FontAwesomeIcon icon={faKey} />
            {PROVIDERS[provider] ?? provider}
          </span>
        ))}
        {detail.disabled && (
          <span className="users-chip is-problem">Account disabled</span>
        )}
      </div>

      <div className="users-stats">
        <div className="users-stat">
          <span className="users-stat-label">Joined</span>
          <span className="users-stat-value">
            {formatDate(detail.createdAt)}
          </span>
          {detail.createdAt && (
            <span className="users-stat-hint">
              {formatTimeAgo(detail.createdAt)}
            </span>
          )}
        </div>
        <div className="users-stat">
          <span className="users-stat-label">Last opened app</span>
          <span className="users-stat-value">
            {device?.lastLaunchedAt
              ? formatTimeAgo(device.lastLaunchedAt)
              : "Unknown"}
          </span>
          {device?.deviceModel && (
            <span className="users-stat-hint">{device.deviceModel}</span>
          )}
        </div>
        <div className="users-stat">
          <span className="users-stat-label">
            <FontAwesomeIcon icon={faCalendarDays} />
            Events
          </span>
          <span className="users-stat-value">
            {formatNumber(detail.stats.events)}
          </span>
        </div>
        <div className="users-stat">
          <span className="users-stat-label">
            <FontAwesomeIcon icon={faCamera} />
            Photos
          </span>
          <span className="users-stat-value">
            {formatNumber(detail.stats.photos)}
          </span>
        </div>
      </div>

      <SubscriptionSection detail={detail} />

      <div className="users-section">
        <h4 className="users-section-title">Recent events</h4>
        {detail.events.length === 0 ? (
          <p className="users-muted">No events yet.</p>
        ) : (
          <ul className="users-events">
            {detail.events.map((event) => (
              <li key={event.id} className="users-event">
                <div className="users-event-main">
                  <span className="users-event-title">{event.name}</span>
                  <span className="users-event-date">
                    {formatDate(event.date)}
                  </span>
                </div>
                <span
                  className="users-event-stat"
                  title="Share link RSVPs: accepted / total"
                >
                  <FontAwesomeIcon icon={faUsers} />
                  {event.going}/{event.responses} RSVPs
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="users-section users-section--row">
        <span className="users-feedback-summary">
          <FontAwesomeIcon icon={faCommentDots} />
          {detail.stats.feedback === 0
            ? "No feedback sent"
            : `${detail.stats.feedback} feedback ${detail.stats.feedback === 1 ? "entry" : "entries"}`}
        </span>
        {detail.stats.feedback > 0 && (
          <Button size="small" variant="muted" onClick={onViewFeedback}>
            View feedback
          </Button>
        )}
      </div>
    </>
  );
}

export function UserDetailPanel({
  authUser,
  user,
  onBack,
  onViewFeedback
}: {
  authUser: User;
  user: AdminUserResult;
  onBack: () => void;
  onViewFeedback: () => void;
}) {
  const toast = useToast();
  const [detail, setDetail] = useState<AdminUserDetail | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setDetail(null);
    setFailed(false);

    async function load() {
      try {
        setDetail(
          await getAdminUserDetail(
            await authUser.getIdToken(),
            user.uid,
            controller.signal
          )
        );
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error("Error loading user detail:", error);
        setFailed(true);
        toast.error("Couldn't load this user's details");
      }
    }

    load();
    return () => controller.abort();
  }, [authUser, user.uid, toast]);

  async function copyUid() {
    try {
      await navigator.clipboard.writeText(user.uid);
      toast.success("User ID copied");
    } catch {
      toast.error("Couldn't copy the user ID");
    }
  }

  const email = detail?.email ?? user.email;
  const shown = { ...user, name: detail?.name ?? user.name };

  return (
    <div className="users-detail-inner">
      <button type="button" className="users-back" onClick={onBack}>
        <FontAwesomeIcon icon={faArrowLeft} />
        All results
      </button>

      <header className="users-profile">
        <span className="users-avatar is-large">{initials(shown)}</span>
        <div className="users-profile-text">
          <h3 className="users-profile-name">{displayName(shown)}</h3>
          {user.username && (
            <span className="users-profile-username">@{user.username}</span>
          )}
          {email && (
            <span className="users-profile-email">
              <a href={`mailto:${email}`}>{email}</a>
              {detail &&
                (detail.emailVerified ? (
                  <FontAwesomeIcon
                    icon={faCircleCheck}
                    className="users-verified"
                    title="Email verified"
                  />
                ) : (
                  <span className="users-unverified">Not verified</span>
                ))}
            </span>
          )}
        </div>
        <div className="users-profile-actions">
          <Button size="small" variant="muted" icon={faCopy} onClick={copyUid}>
            Copy ID
          </Button>
        </div>
      </header>

      {detail ? (
        <DetailBody detail={detail} onViewFeedback={onViewFeedback} />
      ) : failed ? (
        <p className="users-muted">Details couldn&apos;t be loaded.</p>
      ) : (
        <div className="chart-card-loading">
          <span className="chart-card-spinner" />
          <span>Loading details...</span>
        </div>
      )}
    </div>
  );
}
