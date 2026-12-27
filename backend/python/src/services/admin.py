from src.sdk.firebase.users import is_admin_uid
from src.utils.endpoints import endpoint
from src.utils.https import response


@endpoint("GET", auth=True)
def handle_is_admin_request(body, uid):
    return response({"isAdmin": is_admin_uid(uid)}, 200)
