SUPPORTED_LANGUAGES = ("en", "fr", "de")
DEFAULT_LANGUAGE = "en"


def _language_from(value) -> str | None:
    if not isinstance(value, str) or not value:
        return None
    code = value.replace("_", "-").split("-")[0].lower()
    return code if code in SUPPORTED_LANGUAGES else None


def resolve_language(requested=None, user: dict | None = None) -> str:
    user = user or {}
    for candidate in (requested, user.get("language"), user.get("locale")):
        if language := _language_from(candidate):
            return language
    return DEFAULT_LANGUAGE
