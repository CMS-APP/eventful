from datetime import datetime, timezone

from src.sdk.firebase.firestore import doc, get, query
from src.sdk.firebase.users import get_user_info
from src.sdk.integrations.expo_push import send_expo_notifications
from src.templates.messages import push_message
from src.utils.language import resolve_language


def count_unread_notifications(userId):
    docs = query("notifications", userId=userId).stream()
    return sum(1 for doc in docs if (doc.to_dict() or {}).get("read") is False)


def count_pending_invites(userId):
    docs = query("invite", recipient=userId).stream()
    return sum(1 for doc in docs if (doc.to_dict() or {}).get("response") in ("pending", "maybe"))


def recompute_unread_badge(userId):
    badge = count_unread_notifications(userId) + count_pending_invites(userId)
    doc("user", userId, "private", "data").set({"unreadNotificationCount": badge}, merge=True)
    return badge


def recompute_and_notify(userId):
    badge = recompute_unread_badge(userId)
    send_expo_notifications(userId, badge=badge)


def should_push(before, after) -> bool:
    if not after or after.get("push") is not True:
        return False
    return not before or before.get("timestamp") != after.get("timestamp")


EVENT_NOTIFICATION_TYPES = ("invite", "response")


def host_and_guest(senderId, userId, subType):
    return (senderId, userId) if subType == "invite" else (userId, senderId)


def find_event_invite(eventId, hostId, guestId):
    eventSnap = get("event", eventId)
    event = eventSnap.to_dict() if eventSnap.exists else None
    if not event or event.get("userId") != hostId or guestId not in (event.get("invited") or []):
        return None
    invites = query("invite", eventId=eventId, recipient=guestId).limit(1).stream()
    if not (invite := next(iter(invites), None)):
        return None
    return event, invite


def send_notification_push(before, after) -> None:
    if not should_push(before, after) or after.get("type") != "update":
        return
    senderId = after.get("senderId")
    userId = after.get("userId")
    eventId = after.get("eventId")
    subType = after.get("subType")
    if subType not in EVENT_NOTIFICATION_TYPES or not senderId or not userId or not eventId:
        return

    hostId, guestId = host_and_guest(senderId, userId, subType)
    if not (found := find_event_invite(eventId, hostId, guestId)):
        return
    event, invite = found

    if subType == "invite":
        screen = "EventInvite"
        params = {"event": {"id": eventId}, "invite": {"invite": {"id": invite.id}}, "host": hostId}
    else:
        screen = "EventEdit"
        params = {"event": {"id": eventId}}

    sender = get_user_info(senderId) or {}
    title, body = push_message(
        subType,
        resolve_language(user=get_user_info(userId)),
        sender.get("name") or "",
        sender.get("username") or "",
        event.get("name"),
        (after.get("params") or {}).get("response"),
    )
    send_expo_notifications(
        userId, title=title, body=body, data={"screen": screen, "params": params}
    )


def create_event_notification(senderId, userId, eventId, subType) -> bool:
    if subType not in EVENT_NOTIFICATION_TYPES or senderId == userId:
        return False

    hostId, guestId = host_and_guest(senderId, userId, subType)
    if not (found := find_event_invite(eventId, hostId, guestId)):
        return False
    event, invite = found

    sender = get_user_info(senderId) or {}
    params = {
        "name": sender.get("name") or "",
        "username": sender.get("username") or "",
        "eventName": event.get("name") or "",
    }
    if subType == "response":
        params["response"] = (invite.to_dict() or {}).get("response")

    doc("notifications", f"{senderId}_{userId}_{subType}_{eventId}").set(
        {
            "senderId": senderId,
            "userId": userId,
            "eventId": eventId,
            "params": params,
            "type": "update",
            "subType": subType,
            "timestamp": datetime.now(timezone.utc),
            "read": False,
            "push": True,
        }
    )
    return True
