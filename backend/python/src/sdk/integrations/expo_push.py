from src.config import EXPO_ACCESS_TOKEN
from src.sdk.firebase.users import get_user_info
from src.sdk.integrations.http_client import post

EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send"


def send_push_messages(messages):
    try:
        headers = {"Authorization": f"Bearer {EXPO_ACCESS_TOKEN.value}"}
        response = post(EXPO_PUSH_URL, json=messages, headers=headers)
        print(f"Expo notifications sent: {response.status_code} {response.text}")
    except Exception as exc:
        print(f"Error sending Expo notifications: {exc}")


def send_expo_notifications(userId, title="", body="", badge=None, data=None):
    if not (user := get_user_info(userId)):
        print(f"User not found: {userId}")
        return

    push_tokens = user.get("pushTokens", [])
    valid_tokens = [
        token
        for token in push_tokens
        if isinstance(token, str) and token.startswith("ExponentPushToken")
    ]

    if not valid_tokens:
        print(f"No valid Expo push tokens for user: {userId}")
        return

    messages = []
    for token in valid_tokens:
        message = {"to": token, "title": title, "body": body}
        if title or body:
            message["sound"] = "default"
        if badge is not None:
            message["badge"] = badge
        if data is not None:
            message["data"] = data
        messages.append(message)

    send_push_messages(messages)
