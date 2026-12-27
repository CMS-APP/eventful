from src.sdk.firebase.firestore import get
from src.sdk.usernames import (
    changed_recently,
    is_username_taken,
    normalize_username,
    save_username,
)
from src.utils.endpoints import endpoint
from src.utils.https import response


@endpoint("POST", app_check=True, auth=True)
def handle_set_username_request(body, uid):
    if not (username := normalize_username(body.get("username"))):
        return response("Invalid username", 400)

    public = get("user", uid).to_dict() or {}
    private = get("user", uid, "private", "data").to_dict() or {}
    if (current := public.get("username")) == username:
        return response({"username": username}, 200)
    if current and changed_recently(private):
        return response("Username changed too recently", 429)
    if is_username_taken(uid, username):
        return response("Username taken", 409)

    save_username(uid, username, private)
    return response({"username": username}, 200)
