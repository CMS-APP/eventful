from src.sdk.integrations.google import autocomplete, place_details
from src.utils.endpoints import endpoint
from src.utils.https import response


def _handle_autocomplete(body, api_key: str):
    input_text = body["input"]
    session_token = body["sessionToken"]

    try:
        suggestions = autocomplete(input_text, session_token, api_key)
        return response({"suggestions": suggestions}, 200)
    except Exception as exc:
        print(f"Places autocomplete request failed: {exc}")
        return response("Search failed", status=500)


def _handle_place_details(body, api_key: str):
    place_id = body["placeId"]
    session_token = body["sessionToken"]

    try:
        return response(place_details(place_id, session_token, api_key), 200)
    except Exception as exc:
        print(f"Place details request failed: {exc}")
        return response("Place details failed", status=500)


@endpoint("POST", app_check=True)
def handle_location_search_request(body, api_key: str):
    if (action := body["action"]) == "autocomplete":
        return _handle_autocomplete(body, api_key)
    if action == "details":
        return _handle_place_details(body, api_key)

    return response("Invalid action", status=400)
