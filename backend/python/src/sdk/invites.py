from google.cloud.firestore import ArrayUnion

from src.sdk.firebase.firestore import collection, get, query
from src.sdk.notifications import create_event_notification

INVITE_RESPONSES = ("accept", "maybe", "decline")
MAX_DIETARY_LENGTH = 500


def send_invite(hostId, eventId, recipientId) -> dict | None:
    if hostId == recipientId:
        return None
    eventSnap = get("event", eventId)
    if (eventSnap.to_dict() or {}).get("userId") != hostId:
        return None
    if not get("user", recipientId).exists:
        return None

    eventSnap.reference.update({"invited": ArrayUnion([recipientId])})
    existing = query("invite", eventId=eventId, recipient=recipientId).limit(1)
    if existingSnap := next(iter(existing.stream()), None):
        return {"inviteId": existingSnap.id, "created": False}

    inviteRef = collection("invite").document()
    inviteRef.set(
        {
            "id": inviteRef.id,
            "eventId": eventId,
            "sender": hostId,
            "recipient": recipientId,
            "response": "maybe",
        }
    )
    create_event_notification(hostId, recipientId, eventId, "invite")
    return {"inviteId": inviteRef.id, "created": True}


def respond_to_invite(userId, inviteId, updates: dict) -> bool:
    inviteSnap = get("invite", inviteId)
    if not (invite := inviteSnap.to_dict()) or invite.get("recipient") != userId:
        return False

    inviteSnap.reference.update(updates)
    if "response" in updates and updates["response"] != invite.get("response"):
        create_event_notification(userId, invite.get("sender"), invite.get("eventId"), "response")
    return True
