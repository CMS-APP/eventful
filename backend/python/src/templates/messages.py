from src.translations import NEW_EVENT_RESPONSE_COPY, PUSH_COPY

PUSH_RESPONSES = ("accept", "decline", "maybe")


def new_event_response_message(
    language: str, responder: str, event_name: str | None
) -> tuple[str, str]:
    copy = NEW_EVENT_RESPONSE_COPY[language]
    if name := (event_name or "").strip():
        return copy["title"], copy["body"].format(responder=responder, event_name=name)
    return copy["title"], copy["body_no_event"].format(responder=responder)


def push_message(
    kind: str,
    language: str,
    name: str,
    username: str,
    event_name: str | None = None,
    response: str | None = None,
) -> tuple[str, str]:
    copy = PUSH_COPY[language]
    eventTitle = (event_name or "").strip()
    if kind == "follow":
        return copy["follow_title"].format(name=name, username=username), copy["follow_body"]
    if kind == "invite":
        body = copy["invite_body"].format(name=name, username=username)
        return eventTitle or copy["invite_title"], body
    key = f"response_{response}" if response in PUSH_RESPONSES else "response_changed"
    body = copy[key].format(name=name, username=username)
    return eventTitle or copy["response_title"], body
