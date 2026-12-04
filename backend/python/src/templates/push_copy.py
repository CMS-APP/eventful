NEW_EVENT_RESPONSE_COPY = {
    "en": {
        "title": "New Event Response",
        "body": "{responder} just responded to your event ({event_name}).",
        "body_no_event": "{responder} just responded to your event.",
    },
    "fr": {
        "title": "Nouvelle réponse à votre événement",
        "body": "{responder} vient de répondre à votre événement ({event_name}).",
        "body_no_event": "{responder} vient de répondre à votre événement.",
    },
    "de": {
        "title": "Neue Antwort auf dein Event",
        "body": "{responder} hat gerade auf dein Event ({event_name}) geantwortet.",
        "body_no_event": "{responder} hat gerade auf dein Event geantwortet.",
    },
}


def new_event_response_message(
    language: str, responder: str, event_name: str | None
) -> tuple[str, str]:
    copy = NEW_EVENT_RESPONSE_COPY[language]
    if name := (event_name or "").strip():
        return copy["title"], copy["body"].format(responder=responder, event_name=name)
    return copy["title"], copy["body_no_event"].format(responder=responder)
