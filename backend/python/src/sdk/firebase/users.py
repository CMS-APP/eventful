from datetime import datetime, timedelta, timezone

from firebase_admin import auth, firestore
from google.cloud.firestore import SERVER_TIMESTAMP
from google.cloud.firestore_v1.base_query import FieldFilter

from src.sdk.firebase.firestore import get
from src.utils.https import get_bearer_token, response

TOTAL_USER_STATS_COLLECTION = "totalUserStats"


def get_user_info(userId: str) -> dict | None:
    try:
        if not (publicSnap := get("user", userId)).exists:
            return None
        privateSnap = get("user", userId, "private", "data")
        return {**(publicSnap.to_dict() or {}), **(privateSnap.to_dict() or {})}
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


def _last_launches(db) -> dict[str, datetime]:
    return {
        doc.reference.parent.parent.id: launched
        for doc in db.collection_group("private").select(["lastLaunchedAt"]).stream()
        if isinstance(launched := (doc.to_dict() or {}).get("lastLaunchedAt"), datetime)
    }


def snapshot_user_stats(as_of: datetime | None = None) -> None:
    db = firestore.client()
    now = as_of or datetime.now(timezone.utc)
    day = timedelta(days=1)

    ages = [now - launched for launched in _last_launches(db).values()]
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


def _today_user_stats(db) -> dict:
    midnight = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    launched_today = FieldFilter("lastLaunchedAt", ">=", midnight)
    active = {
        doc.reference.parent.parent.id
        for doc in db.collection_group("private").where(filter=launched_today).select([]).stream()
    }
    users = db.get_all([db.collection("user").document(uid) for uid in active], field_paths=[])
    return {
        "date": midnight.strftime("%Y-%m-%d"),
        "newUsers": sum(bool(user.exists and user.create_time >= midnight) for user in users),
        "activeUsers": len(active),
    }


def daily_user_stats(days: int = 90) -> list[dict]:
    db = firestore.client()

    latest = db.collection(TOTAL_USER_STATS_COLLECTION).order_by("date", direction="DESCENDING")
    total_snapshots = []
    for doc in latest.limit(days).stream():
        snapshot = doc.to_dict() or {}
        if isinstance(snapshot.get("date"), str) and isinstance(snapshot.get("totalUsers"), int):
            total_snapshots.append(snapshot)
    total_snapshots.reverse()

    dau_by_date = {}
    oldest = total_snapshots[0]["date"] if total_snapshots else ""
    since_oldest = FieldFilter("date", ">=", oldest)
    for doc in db.collection("activeUserStats").where(filter=since_oldest).stream():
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
    history.append(_today_user_stats(db))
    return history


def verify_token(token):
    result = auth.verify_id_token(token)
    return result.get("uid") if result.get("email_verified") else None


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
