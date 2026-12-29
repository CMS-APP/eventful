from src.sdk.event_responses import is_event_link_open
from src.sdk.firebase.firestore import get, get_many, query

RESPONSE_ORDER = {"accept": 0, "maybe": 1, "decline": 2}


class GuestListError(Exception):
    def __init__(self, message: str, status: int):
        self.message = message
        self.status = status
        super().__init__(message)


def _normalize_response(value: str | None) -> str:
    if value in ("accept", "maybe", "decline"):
        return value
    return "maybe"


def _link_response_guests(event_id: str) -> list[dict]:
    guests: list[dict] = []

    for respDoc in query("eventResponses", eventId=event_id).stream():
        resp = respDoc.to_dict() or {}
        if not (name := resp.get("name")):
            continue
        guests.append({"name": name, "response": _normalize_response(resp.get("response"))})
    return guests


def _first_name(name: str) -> str:
    return name.split()[0] if name.split() else name


def _build_guest_list(event_id: str, event: dict, public: bool = False) -> list[dict]:
    guests: list[dict] = []

    inviteDocs = query("invite", eventId=event_id).stream()
    invites = [invite for snap in inviteDocs if (invite := snap.to_dict() or {}).get("recipient")]
    users = get_many("user", list({invite["recipient"] for invite in invites}))
    names = {snap.id: (snap.to_dict() or {}).get("name") for snap in users}

    for invite in invites:
        recipient = invite["recipient"]
        if not (name := names.get(recipient)):
            continue
        response = _normalize_response(invite.get("response"))
        if public:
            guests.append({"name": _first_name(name), "response": response})
        else:
            guests.append({"uid": recipient, "name": name, "response": response})

    for guest in event.get("guestList") or []:
        if not (name := guest.get("name")):
            continue
        guests.append(
            {
                "name": _first_name(name) if public else name,
                "response": _normalize_response(guest.get("response")),
            }
        )

    guests.extend(_link_response_guests(event_id))
    guests.sort(key=lambda guest: RESPONSE_ORDER.get(guest["response"], 1))
    return guests


def get_event_guest_list(event_id: str, viewer_uid: str) -> list[dict]:
    if not (eventSnap := get("event", event_id)).exists:
        raise GuestListError("Event not found", 404)

    event = eventSnap.to_dict() or {}
    invited = event.get("invited") or []
    if event.get("userId") != viewer_uid and viewer_uid not in invited:
        raise GuestListError("Forbidden", 403)

    return _build_guest_list(event_id, event)


def get_public_event_guest_list(event_id: str) -> list[dict]:
    if not (linkSnap := get("eventLinks", event_id)).exists:
        raise GuestListError("Event not found", 404)

    if not is_event_link_open(linkSnap.to_dict() or {}):
        raise GuestListError("Event not found", 404)

    event = (eventSnap.to_dict() or {}) if (eventSnap := get("event", event_id)).exists else {}
    return _build_guest_list(event_id, event, public=True)
