from datetime import datetime, timedelta, timezone
from typing import cast

from firebase_admin import auth, firestore
from google.cloud.firestore import SERVER_TIMESTAMP
from google.cloud.firestore_v1.base_aggregation import AggregationResult

from src.sdk.firebase.firestore import get
from src.utils.https import get_bearer_token, response

TOTAL_USER_STATS_COLLECTION = "totalUserStats"


def merge_private(public: dict, private: dict) -> dict:
    tokens = [*(private.get("pushTokens") or []), *(public.get("pushTokens") or [])]
    pushTokens = list(dict.fromkeys(tokens))
    return {**public, **private, "pushTokens": pushTokens}


def get_user_info(userId: str) -> dict | None:
    try:
        if not (publicSnap := get("user", userId)).exists:
            return None
        privateSnap = get("user", userId, "private", "data")
        return merge_private(publicSnap.to_dict() or {}, privateSnap.to_dict() or {})
    except Exception as exc:
        print(f"Error getting user details: {exc}")
        return None


def get_verified_email(userId: str) -> str | None:
    try:
        user = auth.get_user(userId)
    except Exception as exc:
        print(f"Error getting auth user: {exc}")
        return None
    return user.email if user.email and user.email_verified and not user.disabled else None


def snapshot_total_users(as_of: datetime | None = None) -> None:
    db = firestore.client()
    now = as_of or datetime.now(timezone.utc)
    day = timedelta(days=1)

    aggregate = cast(list[list[AggregationResult]], db.collection("user").count().get())
    total_users = aggregate[0][0].value

    date = (now - day).strftime("%Y-%m-%d")
    db.collection(TOTAL_USER_STATS_COLLECTION).document(date).set(
        {
            "date": date,
            "totalUsers": total_users,
            "createdAt": SERVER_TIMESTAMP,
        }
    )


def snapshot_active_users(as_of: datetime | None = None) -> None:
    db = firestore.client()
    now = as_of or datetime.now(timezone.utc)
    day = timedelta(days=1)

    dau = 0
    wau = 0
    mau = 0

    for doc in db.collection("user").stream():
        last_launched_at = (doc.to_dict() or {}).get("lastLaunchedAt")
        if last_launched_at is None:
            continue

        age = now - last_launched_at
        if age <= day:
            dau += 1
        if age <= 7 * day:
            wau += 1
        if age <= 30 * day:
            mau += 1

    date = (now - day).strftime("%Y-%m-%d")
    snapshot = {"date": date, "dau": dau, "wau": wau, "mau": mau}
    db.collection("activeUserStats").document(date).set({**snapshot, "createdAt": SERVER_TIMESTAMP})


def snapshot_users_by_country(as_of: datetime | None = None) -> None:
    db = firestore.client()
    now = as_of or datetime.now(timezone.utc)
    day = timedelta(days=1)

    by_region: dict[str, int] = {}
    total = 0

    for doc in db.collection("user").stream():
        region = (doc.to_dict() or {}).get("region")
        key = region if isinstance(region, str) and region else "unknown"
        by_region[key] = by_region.get(key, 0) + 1
        total += 1

    date = (now - day).strftime("%Y-%m-%d")
    snapshot = {"date": date, "total": total, "byRegion": by_region}
    db.collection("countryUserStats").document(date).set(
        {**snapshot, "createdAt": SERVER_TIMESTAMP}
    )


def verify_token(token):
    result = auth.verify_id_token(token)
    return result.get("uid")


def get_request_uid(req) -> str | None:
    if not (token := get_bearer_token(req)):
        return None
    try:
        return verify_token(token)
    except Exception as exc:
        print(f"Token verification failed: {exc}")
        return None


def admin_auth_error():
    return response("Unauthorized", 401)


def is_admin(req):
    if not (uid := get_request_uid(req)):
        return False

    admin_doc = get("admin", "admin")
    uids = (admin_doc.to_dict() or {}).get("uids", []) if admin_doc.exists else []
    return uid in uids
