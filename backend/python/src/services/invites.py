from src.sdk.invites import INVITE_RESPONSES, MAX_DIETARY_LENGTH, respond_to_invite, send_invite
from src.utils.endpoints import endpoint
from src.utils.https import response


@endpoint("POST", app_check=True, auth=True)
def handle_send_invite_request(body, hostId):
    if not (result := send_invite(hostId, body["eventId"], body["recipientId"])):
        return response("Forbidden", 403)
    return response(result, 200)


@endpoint("POST", app_check=True, auth=True)
def handle_respond_to_invite_request(body, userId):
    updates = {}
    if (userResponse := body.get("response")) is not None:
        if userResponse not in INVITE_RESPONSES:
            return response("Invalid response", 400)
        updates["response"] = userResponse

    if (dietary := body.get("dietary")) is not None:
        if not isinstance(dietary, str) or len(dietary) > MAX_DIETARY_LENGTH:
            return response("Invalid dietary", 400)
        updates["dietary"] = dietary

    if not respond_to_invite(userId, body["inviteId"], updates):
        return response("Forbidden", 403)
    return response("Invite updated", 200)
