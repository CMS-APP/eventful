from firebase_admin import firestore

from src.sdk.firebase.firestore import get, query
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
    userRef = firestore.client().collection("user").document(userId)
    userRef.set({"unreadNotificationCount": badge}, merge=True)
    return badge


def recompute_and_notify(userId):
    badge = recompute_unread_badge(userId)
    send_expo_notifications(userId, badge=badge)


def should_push(before, after) -> bool:
    if not after or after.get("push") is not True:
        return False
    return not before or before.get("timestamp") != after.get("timestamp")


def send_notification_push(before, after) -> None:
    if not should_push(before, after) or after.get("type") != "update":
        return
    senderId = after.get("senderId")
    userId = after.get("userId")
    if not senderId or not userId or not (eventId := after.get("eventId")):
        return
    if not (eventSnap := get("event", eventId)).exists:
        return

    event = eventSnap.to_dict() or {}
    invited = event.get("invited") or []
    subType = after.get("subType")
    if subType == "invite" and event.get("userId") == senderId and userId in invited:
        invites = query("invite", eventId=eventId, recipient=userId).limit(1).stream()
        if not (invite := next(iter(invites), None)):
            return
        inviteParams = {"invite": {"id": invite.id}}
        params = {"event": {"id": eventId}, "invite": inviteParams, "host": senderId}
        data = {"screen": "EventInvite", "params": params}
    elif subType == "response" and event.get("userId") == userId and senderId in invited:
        data = {"screen": "EventEdit", "params": {"event": {"id": eventId}}}
    else:
        return

    sender = get_user_info(senderId) or {}
    title, body = push_message(
        subType,
        resolve_language(user=get_user_info(userId)),
        sender.get("name") or "",
        sender.get("username") or "",
        event.get("name"),
        (after.get("params") or {}).get("response"),
    )
    send_expo_notifications(userId, title=title, body=body, data=data)
