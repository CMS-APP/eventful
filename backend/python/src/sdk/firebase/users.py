from datetime import datetime, timedelta, timezone

from firebase_admin import auth, firestore
from google.cloud.firestore import SERVER_TIMESTAMP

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


def snapshot_user_stats(as_of: datetime | None = None) -> None:
    db = firestore.client()
    now = as_of or datetime.now(timezone.utc)
    day = timedelta(days=1)

    last_launches: dict[str, datetime] = {}
    for doc in [
        *db.collection("user").select(["lastLaunchedAt"]).stream(),
        *db.collection_group("private").select(["lastLaunchedAt"]).stream(),
    ]:
        if isinstance(launched := (doc.to_dict() or {}).get("lastLaunchedAt"), datetime):
            uid = doc.reference.path.split("/")[1]
            last_launches[uid] = max(launched, last_launches.get(uid, launched))

    ages = [now - launched for launched in last_launches.values()]
    date = (now - day).strftime("%Y-%m-%d")
    db.collection(TOTAL_USER_STATS_COLLECTION).document(date).set(
        {"date": date, "totalUsers": len(ages), "createdAt": SERVER_TIMESTAMP}
    )
    db.collection("activeUserStats").document(date).set(
        {
            "date": date,
            "dau": sum(age <= day for age in ages),
            "wau": sum(age <= 7 * day for age in ages),
            "mau": sum(age <= 30 * day for age in ages),
            "createdAt": SERVER_TIMESTAMP,
        }
    )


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


def daily_user_stats(days: int = 90) -> list[dict]:
    db = firestore.client()

    total_snapshots = []
    for doc in db.collection(TOTAL_USER_STATS_COLLECTION).stream():
        snapshot = doc.to_dict() or {}
        if isinstance(snapshot.get("date"), str) and isinstance(
            snapshot.get("totalUsers"), int
        ):
            total_snapshots.append(snapshot)
    total_snapshots.sort(key=lambda snapshot: snapshot["date"], reverse=True)
    total_snapshots = total_snapshots[:days]
    total_snapshots.sort(key=lambda snapshot: snapshot["date"])

    dau_by_date = {}
    for doc in db.collection("activeUserStats").stream():
        snapshot = doc.to_dict() or {}
        date = snapshot.get("date")
        dau = snapshot.get("dau")
        if isinstance(date, str) and isinstance(dau, int):
            dau_by_date[date] = dau

    history = []
    previous_total = None
    for snapshot in total_snapshots:
        date = snapshot["date"]
        total = snapshot["totalUsers"]
        new_users = 0 if previous_total is None else max(0, total - previous_total)
        history.append(
            {
                "date": date,
                "newUsers": new_users,
                "activeUsers": dau_by_date.get(date, 0),
            }
        )
        previous_total = total
    return history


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


def is_admin_uid(uid: str) -> bool:
    return uid in (get("admin", "admin").to_dict() or {}).get("uids", [])


def is_admin(req):
    return bool(uid := get_request_uid(req)) and is_admin_uid(uid)
