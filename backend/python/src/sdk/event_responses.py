from datetime import datetime, timezone

from firebase_admin import firestore
from google.cloud.firestore import Query

from src.sdk.firebase.users import get_user_info
from src.sdk.integrations.expo_push import send_expo_notifications
from src.templates.messages import new_event_response_message
from src.utils.language import resolve_language

COOLDOWN_SECONDS = 5 * 60


class CooldownActive(Exception):
    def __init__(self, remaining_seconds: int):
        self.remaining_seconds = remaining_seconds
        super().__init__(f"Cooldown active for {remaining_seconds}s")


def _find_existing_response(db, event_id, email, device_id):
    emailSnap = None
    if email:
        emailSnap = list(
            db.collection("eventResponses")
            .where("email", "==", email)
            .where("eventId", "==", event_id)
            .order_by("responseTimestamp", direction=Query.DESCENDING)
            .limit(1)
            .stream()
        )

    deviceSnap = list(
        db.collection("eventResponses")
        .where("deviceId", "==", device_id)
        .where("eventId", "==", event_id)
        .order_by("responseTimestamp", direction=Query.DESCENDING)
        .limit(1)
        .stream()
    )
    return emailSnap, deviceSnap


def _notify_host(host_id, responder_label, event_name) -> None:
    language = resolve_language(user=get_user_info(host_id))
    title, body = new_event_response_message(language, responder_label, event_name)
    send_expo_notifications(host_id, title=title, body=body)


def record_event_response(
    *, event_id, event_name, host_id, user_response, name, email, device_id
) -> str:
    responderLabel = f"{name} ({email})" if email else name
    db = firestore.client()

    emailSnap, deviceSnap = _find_existing_response(db, event_id, email, device_id)
    eResp = emailSnap[0].to_dict() if emailSnap else None
    dResp = deviceSnap[0].to_dict() if deviceSnap else None

    if eResp or dResp:
        eRespTime = eResp["responseTimestamp"] if eResp else None
        dRespTime = dResp["responseTimestamp"] if dResp else None
        lastResponseTime = max(t for t in (eRespTime, dRespTime) if t is not None)

        now = datetime.now(timezone.utc)
        seconds = (now - lastResponseTime).total_seconds()
        if seconds < COOLDOWN_SECONDS:
            raise CooldownActive(int(COOLDOWN_SECONDS - seconds))

        responseRef = emailSnap[0].reference if emailSnap else deviceSnap[0].reference
        responseRef.update(
            {
                "response": user_response,
                "responseTimestamp": now,
                "name": name,
                "email": email,
            }
        )

        if host_id:
            _notify_host(host_id, responderLabel, event_name)
        return "updated"

    now = datetime.now(timezone.utc)
    dof = db.collection("eventResponses").document()
    dof.set(
        {
            "id": dof.id,
            "eventId": event_id,
            "hostId": host_id,
            "email": email,
            "deviceId": device_id,
            "response": user_response,
            "responseTimestamp": now,
            "name": name,
        }
    )

    if host_id:
        _notify_host(host_id, responderLabel, event_name)

    return "created"


def is_event_link_open(link: dict) -> bool:
    dateTime = link.get("dateTime")
    isExpired = dateTime is not None and dateTime <= datetime.now(timezone.utc)
    return bool(link.get("enabled")) and not isExpired


def get_event_link(event_id: str) -> dict | None:
    if not (link := firestore.client().collection("eventLinks").document(event_id).get()).exists:
        return None
    return link.to_dict() or {}


def delete_event_link_and_responses(event_id: str) -> int:
    db = firestore.client()
    writer = db.bulk_writer()
    responses = list(db.collection("eventResponses").where("eventId", "==", event_id).stream())
    for doc in responses:
        writer.delete(doc.reference)
    writer.delete(db.collection("eventLinks").document(event_id))
    writer.close()
    return len(responses)
