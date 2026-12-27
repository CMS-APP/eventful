from src.sdk.event_guest_list import (
    GuestListError,
    get_event_guest_list,
    get_public_event_guest_list,
)
from src.utils.endpoints import endpoint
from src.utils.https import response


@endpoint("GET", auth="optional")
def handle_event_guest_list_request(body, viewerUid):
    eventId = body["eventId"]

    try:
        if viewerUid:
            guests = get_event_guest_list(eventId, viewerUid)
        else:
            guests = get_public_event_guest_list(eventId)
    except GuestListError as exc:
        return response(exc.message, exc.status)
    except Exception as exc:
        print(f"Error getting event guest list: {exc}")
        return response("Internal Server Error", 500)

    return response({"guests": guests}, 200)
