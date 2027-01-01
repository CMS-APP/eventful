import re

from src.sdk.firebase.app_versions import PLATFORMS, get_minimum_versions, set_minimum_versions
from src.utils.endpoints import endpoint
from src.utils.https import response

VERSION_PATTERN = re.compile(r"^\d{1,3}\.\d{1,3}\.\d{1,3}$")


def is_valid_version(value) -> bool:
    return isinstance(value, str) and bool(VERSION_PATTERN.match(value))


@endpoint("GET", admin=True)
def handle_get_app_versions_request(body):
    return response(get_minimum_versions(), 200)


@endpoint("POST", auth=True, admin=True)
def handle_set_app_versions_request(body, uid):
    if not (versions := {platform: body[platform] for platform in PLATFORMS if platform in body}):
        return response("Provide an ios and/or android version", 400)
    if invalid := [p for p, v in versions.items() if not is_valid_version(v)]:
        return response(f"Invalid version for {', '.join(invalid)}; use the format 1.2.3", 400)
    return response(set_minimum_versions(versions, uid), 200)


def handle_app_versions_request(req):
    if req.method == "POST":
        return handle_set_app_versions_request(req)
    return handle_get_app_versions_request(req)
