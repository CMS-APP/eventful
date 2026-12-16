from firebase_functions import https_fn

from src.sdk.event_responses import (
    CooldownActive,
    delete_event_link_and_responses,
    get_event_link,
    is_event_link_open,
    record_event_response,
)
from src.sdk.integrations.recaptcha import verify_recaptcha
from src.utils.https import require_method, response

VALID_RESPONSES = ("accept", "maybe", "decline")
MAX_NAME_LENGTH = 100
MAX_EMAIL_LENGTH = 254


def handle_respond_to_event_request(req: https_fn.Request, recaptcha_secret) -> https_fn.Response:
    if err := require_method(req, "POST"):
        return err

    body = req.get_json(silent=True) or {}
    eventId = body.get("eventId")
    userResponse = body.get("response")
    name = body.get("name")
    email = body.get("email")
    recaptchaToken = body.get("recaptchaToken")
    deviceId = body.get("deviceId")

    if not eventId or not userResponse or not name or not recaptchaToken or not deviceId:
        return response("Missing required fields", 400)
    if userResponse not in VALID_RESPONSES:
        return response("Invalid response", 400)
    if not isinstance(name, str) or not (name := name.strip()) or len(name) > MAX_NAME_LENGTH:
        return response("Invalid name", 400)
    email = email or ""
    if not isinstance(email, str) or len(email := email.strip()) > MAX_EMAIL_LENGTH:
        return response("Invalid email", 400)

    try:
        if not verify_recaptcha(recaptcha_secret, recaptchaToken):
            return response("reCAPTCHA validation failed", 403)

        link = get_event_link(eventId)
        if not link or not is_event_link_open(link) or not (hostId := link.get("userId")):
            return response("Event not found", 404)

        result = record_event_response(
            event_id=eventId,
            event_name=link.get("eventName"),
            host_id=hostId,
            user_response=userResponse,
            name=name,
            email=email,
            device_id=deviceId,
        )
    except CooldownActive as cooldown:
        msg = f"Too many responses. Please wait: {cooldown.remaining_seconds} seconds."
        return response(msg, 429)
    except Exception as exc:
        print(f"Error processing request: {exc}")
        return response("Internal Server Error", 500)

    message = "Response updated" if result == "updated" else "Response recorded"
    return response(message, 200)


def handle_event_deleted(event) -> None:
    eventId = event.params["eventId"]
    deleted = delete_event_link_and_responses(eventId)
    print(f"Deleted event link and {deleted} responses for event {eventId}")
