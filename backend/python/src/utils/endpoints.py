from collections.abc import Callable
from functools import wraps
from typing import Any, Literal

from src.sdk.firebase.app_check import app_check_error, verify_app_check
from src.sdk.firebase.users import admin_auth_error, get_request_uid, is_admin
from src.utils.https import format_request, get_bearer_token, require_method, response


def endpoint(
    method: str,
    *,
    app_check: bool = False,
    auth: bool | Literal["optional"] = False,
    admin: bool = False,
):
    def decorator(handler: Callable[..., Any]) -> Callable[..., Any]:
        @wraps(handler)
        def wrapper(req, *args):
            if err := require_method(req, method):
                return err
            if app_check and not verify_app_check(req):
                return app_check_error()
            if admin and not is_admin(req):
                return admin_auth_error()

            body = format_request(req)
            if not auth:
                return handler(body, *args)

            if not (uid := get_request_uid(req)) and (auth is True or get_bearer_token(req)):
                return response("Unauthorized", 401)
            return handler(body, uid, *args)

        return wrapper

    return decorator
