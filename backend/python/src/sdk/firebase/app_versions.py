from google.cloud.firestore import SERVER_TIMESTAMP

from src.sdk.firebase.firestore import doc, get

PLATFORMS = ("ios", "android")


def get_minimum_versions() -> dict:
    data = get("stats", "appVersions").to_dict() or {}
    return {platform: data.get(platform) for platform in PLATFORMS}


def set_minimum_versions(versions: dict, uid: str) -> dict:
    doc("stats", "appVersions").set(
        {**versions, "updatedAt": SERVER_TIMESTAMP, "updatedBy": uid}, merge=True
    )
    return get_minimum_versions()
