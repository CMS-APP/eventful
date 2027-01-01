import re
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

from firebase_admin import auth

from src.sdk.firebase.firestore import count, get, get_many
from src.sdk.firebase.firestore import query as find
from src.sdk.integrations.algolia import search_users
from src.sdk.integrations.revenuecat import fetch_customer_subscription

UID_PATTERN = re.compile(r"^[A-Za-z0-9]{28}$")
EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
RECENT_EVENTS = 5
DEVICE_FIELDS = ("platform", "appVersion", "language", "locale", "deviceModel", "osVersion")


def _lookup_auth_user(query: str) -> tuple[str, str | None] | None:
    try:
        if EMAIL_PATTERN.match(query):
            record = auth.get_user_by_email(query)
        elif UID_PATTERN.match(query):
            record = auth.get_user(query)
        else:
            return None
    except auth.UserNotFoundError:
        return None
    return (record.uid, record.email) if record.uid else None


def _emails_by_uid(uids: list[str]) -> dict[str, str | None]:
    if not uids:
        return {}
    result = auth.get_users([auth.UidIdentifier(uid) for uid in uids])
    return {record.uid: record.email for record in result.users}


def _profiles_by_uid(uids: list[str]) -> dict[str, dict]:
    return {snap.id: snap.to_dict() or {} for snap in get_many("user", uids) if snap.exists}


def _to_result(uid: str, profile: dict, email: str | None) -> dict:
    return {
        "uid": uid,
        "name": profile.get("name"),
        "username": profile.get("username"),
        "email": email,
    }


def search_admin_users(query: str, algolia_app_id, algolia_api_key, limit: int) -> list[dict]:
    if found := _lookup_auth_user(query):
        uid, email = found
        return [_to_result(uid, _profiles_by_uid([uid]).get(uid, {}), email)]
    if EMAIL_PATTERN.match(query):
        return []

    hits = search_users(algolia_app_id, algolia_api_key, query, limit, 0)["hits"]
    emails = _emails_by_uid([hit["uid"] for hit in hits])
    return [_to_result(hit["uid"], hit, emails.get(hit["uid"])) for hit in hits]


def _iso(value) -> str | None:
    if isinstance(value, datetime):
        return value.isoformat()
    if isinstance(value, (int, float)):
        return datetime.fromtimestamp(value / 1000, tz=timezone.utc).isoformat()
    return None


def _device(uid: str) -> dict | None:
    if not (data := get("user", uid, "private", "data").to_dict()):
        return None
    return {
        **{field: data.get(field) for field in DEVICE_FIELDS},
        "lastLaunchedAt": _iso(data.get("lastLaunchedAt")),
    }


def _event_summary(snap) -> dict:
    data = snap.to_dict() or {}
    responses = [
        (r.to_dict() or {}).get("response")
        for r in find("eventResponses", eventId=snap.id).stream()
    ]
    return {
        "id": snap.id,
        "name": data.get("name") or "Untitled event",
        "date": _iso(data.get("date")),
        "responses": len(responses),
        "going": responses.count("Accept"),
    }


def _events(uid: str) -> tuple[int, list[dict]]:
    snaps = list(find("event", userId=uid).select(["name", "date"]).stream())
    oldest = datetime.min.replace(tzinfo=timezone.utc)
    snaps.sort(key=lambda snap: (snap.to_dict() or {}).get("date") or oldest, reverse=True)
    return len(snaps), [_event_summary(snap) for snap in snaps[:RECENT_EVENTS]]


def _feedback_count(uid: str) -> int:
    return sum(
        1
        for snap in find("feedback", userId=uid).stream()
        if not (snap.to_dict() or {}).get("deleted")
    )


def _subscription(uid: str, rc_project_id: str, rc_api_key: str) -> tuple[dict | None, bool]:
    try:
        return fetch_customer_subscription(rc_project_id, rc_api_key, uid), False
    except Exception as exc:
        print(f"RevenueCat customer lookup failed for {uid}: {exc}")
        return None, True


def get_admin_user_detail(uid: str, rc_project_id: str, rc_api_key: str) -> dict | None:
    try:
        record = auth.get_user(uid)
    except auth.UserNotFoundError:
        return None

    with ThreadPoolExecutor(max_workers=7) as executor:
        profile = executor.submit(lambda: get("user", uid).to_dict() or {})
        device = executor.submit(_device, uid)
        minimum = executor.submit(lambda: get("stats", "appVersions").to_dict() or {})
        events = executor.submit(_events, uid)
        photo_count = executor.submit(count, find("photoBoothPhotos", userId=uid))
        feedback_count = executor.submit(_feedback_count, uid)
        subscription = executor.submit(_subscription, uid, rc_project_id, rc_api_key)

    plan, plan_failed = subscription.result()
    event_count, recent_events = events.result()
    metadata = record.user_metadata
    return {
        "uid": uid,
        "name": profile.result().get("name"),
        "username": profile.result().get("username"),
        "email": record.email,
        "emailVerified": record.email_verified,
        "disabled": record.disabled,
        "providers": [provider.provider_id for provider in record.provider_data],
        "createdAt": _iso(metadata.creation_timestamp),
        "lastSignInAt": _iso(metadata.last_sign_in_timestamp),
        "device": device.result(),
        "minimumVersions": {
            platform: minimum.result().get(platform) for platform in ("ios", "android")
        },
        "subscription": plan,
        "subscriptionUnavailable": plan_failed,
        "stats": {
            "events": event_count,
            "photos": photo_count.result(),
            "feedback": feedback_count.result(),
        },
        "events": recent_events,
    }
