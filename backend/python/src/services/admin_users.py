from src.sdk.firebase.admin_users import get_admin_user_detail, search_admin_users
from src.utils.endpoints import endpoint
from src.utils.https import response

MAX_RESULTS = 20


@endpoint("GET", admin=True)
def handle_admin_user_search_request(body, algolia_app_id, algolia_api_key):
    if not (query := (body.get("q") or "").strip().lstrip("@")):
        return response({"users": []}, 200)
    users = search_admin_users(query, algolia_app_id, algolia_api_key, MAX_RESULTS)
    return response({"users": users}, 200)


@endpoint("GET", admin=True)
def handle_admin_user_detail_request(body, rc_api_key, rc_project_id):
    if not (uid := (body.get("uid") or "").strip()):
        return response("Missing uid", 400)
    if not (detail := get_admin_user_detail(uid, rc_project_id, rc_api_key)):
        return response("User not found", 404)
    return response(detail, 200)
