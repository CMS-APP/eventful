import re
from datetime import datetime, timedelta, timezone

from google.cloud.firestore import SERVER_TIMESTAMP

from src.sdk.firebase.firestore import doc, query

USERNAME_PATTERN = re.compile(r"^(?=.*[a-z])[a-z0-9_.-]{3,20}$")
USERNAME_COOLDOWN = timedelta(days=30)


def normalize_username(value) -> str | None:
    if not isinstance(value, str):
        return None
    username = value.strip().lower()
    return username if USERNAME_PATTERN.match(username) else None


def changed_recently(private: dict) -> bool:
    last_change = private.get("usernameUpdateDate")
    if isinstance(last_change, int | float):
        last_change = datetime.fromtimestamp(last_change / 1000, tz=timezone.utc)
    if not isinstance(last_change, datetime):
        return False
    return datetime.now(timezone.utc) - last_change < USERNAME_COOLDOWN


def is_username_taken(uid: str, username: str) -> bool:
    return any(holder.id != uid for holder in query("user", username=username).limit(2).get())


def save_username(uid: str, username: str, private: dict) -> None:
    doc("user", uid).set({"uid": uid, "username": username}, merge=True)
    private_update = {"usernameUpdateDate": SERVER_TIMESTAMP}
    if "usernameCreateDate" not in private:
        private_update["usernameCreateDate"] = SERVER_TIMESTAMP
    doc("user", uid, "private", "data").set(private_update, merge=True)
