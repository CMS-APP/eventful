from collections import defaultdict
from datetime import datetime, timedelta, timezone

from firebase_admin import firestore

RETENTION_STATS_COLLECTION = "retentionStats"
LATEST_RETENTION_DOC = "latest"
WINDOW_DAYS = 30
REPEAT_WINDOW_DAYS = 90
COHORT_MONTHS = 12
COHORT_OFFSETS = 7
TOP_COUNTRIES = 10
UNKNOWN = "unknown"
TOP_UNSUPPORTED_LANGUAGES = 8
SUPPORTED_LANGUAGES = {"en", "fr", "de"}


def _month_index(date: datetime) -> int:
    return date.year * 12 + date.month - 1


def _month_key(index: int) -> str:
    return f"{index // 12:04d}-{index % 12 + 1:02d}"


def _read_users() -> tuple[dict[str, datetime], dict[str, str], dict[str, str]]:
    signups = {}
    regions = {}
    languages = {}
    for doc in firestore.client().collection("user").select(["region", "locale"]).stream():
        if not doc.create_time:
            continue
        data = doc.to_dict() or {}
        signups[doc.id] = datetime.fromtimestamp(doc.create_time.timestamp(), tz=timezone.utc)
        region = data.get("region")
        regions[doc.id] = region.upper() if isinstance(region, str) and region else UNKNOWN
        locale = data.get("locale")
        languages[doc.id] = (
            locale.split("-")[0].lower() if isinstance(locale, str) and locale else UNKNOWN
        )
    return signups, regions, languages


def _event_dates_by_host() -> dict[str, list[datetime]]:
    eventsByHost = defaultdict(list)
    for doc in firestore.client().collection("event").select(["userId"]).stream():
        if (hostId := (doc.to_dict() or {}).get("userId")) and doc.create_time:
            eventsByHost[hostId].append(
                datetime.fromtimestamp(doc.create_time.timestamp(), tz=timezone.utc)
            )
    for dates in eventsByHost.values():
        dates.sort()
    return eventsByHost


def _is_repeat_host(dates: list[datetime]) -> bool:
    first = dates[0]
    return any(
        timedelta(days=1) <= date - first <= timedelta(days=REPEAT_WINDOW_DAYS)
        for date in dates[1:]
    )


def _new_hosts(eventsByHost, start: datetime, end: datetime) -> int:
    return sum(1 for dates in eventsByHost.values() if start <= dates[0] < end)


def _active_hosts(eventsByHost, start: datetime, end: datetime) -> int:
    return sum(1 for dates in eventsByHost.values() if any(start <= date < end for date in dates))


def _repeat_host_rate(eventsByHost, start: datetime, end: datetime) -> dict:
    hosts = [dates for dates in eventsByHost.values() if start <= dates[0] < end]
    repeaters = sum(1 for dates in hosts if _is_repeat_host(dates))
    return {"rate": repeaters / len(hosts) if hosts else None, "hosts": len(hosts)}


def _signups(signups: dict[str, datetime], start: datetime, end: datetime) -> int:
    return sum(1 for date in signups.values() if start <= date < end)


def _cohorts(signups, eventsByHost, now: datetime) -> list[dict]:
    currentMonth = _month_index(now)
    eventMonthsByHost = {
        hostId: {_month_index(date) for date in dates} for hostId, dates in eventsByHost.items()
    }
    membersByMonth = defaultdict(list)
    for uid, date in signups.items():
        membersByMonth[_month_index(date)].append(uid)

    cohorts = []
    for month in range(currentMonth - COHORT_MONTHS + 1, currentMonth + 1):
        members = membersByMonth.get(month, [])
        retention = []
        for offset in range(COHORT_OFFSETS):
            if month + offset > currentMonth or not members:
                retention.append(None)
                continue
            returned = sum(
                1 for uid in members if month + offset in eventMonthsByHost.get(uid, set())
            )
            retention.append(returned / len(members))
        cohorts.append(
            {"month": _month_key(month), "signups": len(members), "retention": retention}
        )
    return cohorts


def _countries(signups, regions, eventsByHost, now: datetime) -> dict:
    window = timedelta(days=WINDOW_DAYS)
    byRegion = defaultdict(lambda: {"current": 0, "previous": 0, "users": 0, "hosts": 0})
    for uid, date in signups.items():
        stats = byRegion[regions[uid]]
        stats["users"] += 1
        if uid in eventsByHost:
            stats["hosts"] += 1
        if now - window <= date < now:
            stats["current"] += 1
        elif now - 2 * window <= date < now - window:
            stats["previous"] += 1

    unknown = byRegion.pop(UNKNOWN, {"current": 0, "users": 0})
    top = sorted(
        byRegion.items(),
        key=lambda item: (item[1]["current"], item[1]["users"]),
        reverse=True,
    )[:TOP_COUNTRIES]
    return {
        "top": [
            {
                "region": region,
                "signups": {"current": stats["current"], "previous": stats["previous"]},
                "users": stats["users"],
                "hostRate": stats["hosts"] / stats["users"] if stats["users"] else None,
            }
            for region, stats in top
        ],
        "unknown": {"signups": unknown["current"], "users": unknown["users"]},
    }


def _languages(signups, languages, eventsByHost, now: datetime) -> dict:
    window = timedelta(days=WINDOW_DAYS)
    byLanguage = defaultdict(lambda: {"current": 0, "previous": 0, "users": 0, "hosts": 0})
    for uid, date in signups.items():
        stats = byLanguage[languages[uid]]
        stats["users"] += 1
        if uid in eventsByHost:
            stats["hosts"] += 1
        if now - window <= date < now:
            stats["current"] += 1
        elif now - 2 * window <= date < now - window:
            stats["previous"] += 1

    unknown = byLanguage.pop(UNKNOWN, {"current": 0, "users": 0})
    supported = {lang: stats for lang, stats in byLanguage.items() if lang in SUPPORTED_LANGUAGES}
    unsupported = {
        lang: stats for lang, stats in byLanguage.items() if lang not in SUPPORTED_LANGUAGES
    }

    def total(group: dict, key: str) -> int:
        return sum(stats[key] for stats in group.values())

    def share(key: str) -> dict:
        known = total(byLanguage, key)
        count = total(unsupported, key)
        return {"unsupported": count, "known": known, "rate": count / known if known else None}

    def host_rate(group: dict) -> float | None:
        users = total(group, "users")
        return total(group, "hosts") / users if users else None

    top = sorted(
        unsupported.items(),
        key=lambda item: (item[1]["current"], item[1]["users"]),
        reverse=True,
    )[:TOP_UNSUPPORTED_LANGUAGES]
    return {
        "unsupportedShare": {"current": share("current"), "previous": share("previous")},
        "hostRate": {"supported": host_rate(supported), "unsupported": host_rate(unsupported)},
        "topUnsupported": [
            {
                "language": lang,
                "signups": {"current": stats["current"], "previous": stats["previous"]},
                "users": stats["users"],
                "hostRate": stats["hosts"] / stats["users"] if stats["users"] else None,
            }
            for lang, stats in top
        ],
        "unknown": {"signups": unknown["current"], "users": unknown["users"]},
    }


def compute_retention_stats(now: datetime | None = None) -> dict:
    now = now or datetime.now(timezone.utc)
    window = timedelta(days=WINDOW_DAYS)
    repeatWindow = timedelta(days=REPEAT_WINDOW_DAYS)

    signups, regions, languages = _read_users()
    eventsByHost = _event_dates_by_host()

    return {
        "generatedAt": now.isoformat(),
        "currentMonth": _month_key(_month_index(now)),
        "headline": {
            "signups": {
                "current": _signups(signups, now - window, now),
                "previous": _signups(signups, now - 2 * window, now - window),
            },
            "newHosts": {
                "current": _new_hosts(eventsByHost, now - window, now),
                "previous": _new_hosts(eventsByHost, now - 2 * window, now - window),
            },
            "activeHosts": {
                "current": _active_hosts(eventsByHost, now - window, now),
                "previous": _active_hosts(eventsByHost, now - 2 * window, now - window),
            },
            "repeatHostRate": {
                "current": _repeat_host_rate(
                    eventsByHost, now - 2 * repeatWindow, now - repeatWindow
                ),
                "previous": _repeat_host_rate(
                    eventsByHost, now - 3 * repeatWindow, now - 2 * repeatWindow
                ),
            },
        },
        "totals": {
            "signups": len(signups),
            "hosts": len(eventsByHost),
            "events": sum(len(dates) for dates in eventsByHost.values()),
        },
        "cohorts": _cohorts(signups, eventsByHost, now),
        "countries": _countries(signups, regions, eventsByHost, now),
        "languages": _languages(signups, languages, eventsByHost, now),
    }


def save_retention_stats(stats: dict) -> None:
    collection = firestore.client().collection(RETENTION_STATS_COLLECTION)
    collection.document(stats["generatedAt"][:10]).set(stats)
    collection.document(LATEST_RETENTION_DOC).set(stats)


def snapshot_retention_stats() -> None:
    save_retention_stats(compute_retention_stats())


def latest_retention_stats() -> dict | None:
    doc = (
        firestore.client()
        .collection(RETENTION_STATS_COLLECTION)
        .document(LATEST_RETENTION_DOC)
        .get()
    )
    return doc.to_dict() if doc.exists else None
