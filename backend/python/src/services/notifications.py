from src.sdk.firebase.app_check import app_check_error, verify_app_check
from src.sdk.firebase.users import get_request_uid
from src.sdk.notifications import (
    create_event_notification,
    recompute_and_notify,
    send_notification_push,
)
from src.utils.firestore_events import event_before_after
from src.utils.https import format_request, require_method, response


def _handle_badge_trigger(event, field: str, context: str) -> None:
    before, after = event_before_after(event)
    userId = (after or before or {}).get(field)
    if not userId:
        return

    try:
        recompute_and_notify(userId)
    except Exception as exc:
        print(f"Error updating badge for {context}: {exc}")


def handle_notification_written(event):
    _handle_badge_trigger(event, "userId", "notification")
    send_notification_push(*event_before_after(event))


def handle_invite_written(event):
    _handle_badge_trigger(event, "recipient", "invite")


def handle_create_notification_request(req):
    if err := require_method(req, "POST"):
        return err
    if not verify_app_check(req):
        return app_check_error()
    if not (senderId := get_request_uid(req)):
        return response("Unauthorized", 401)

    body = format_request(req)
    userId = body.get("userId")
    eventId = body.get("eventId")
    subType = body.get("subType")
    if not all(isinstance(value, str) and value for value in (userId, eventId, subType)):
        return response("Missing required fields", 400)

    if not create_event_notification(senderId, userId, eventId, subType):
        return response("Forbidden", 403)
    return response("Notification created", 200)
