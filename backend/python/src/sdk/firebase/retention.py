from collections import defaultdict
from datetime import datetime, timedelta, timezone

from firebase_admin import firestore

RETENTION_STATS_COLLECTION = "retentionStats"
LATEST_RETENTION_DOC = "latest"
WINDOW_DAYS = 30
REPEAT_WINDOW_DAYS = 90
COHORT_MONTHS = 12
COHORT_OFFSETS = 7


def _month_index(date: datetime) -> int:
    return date.year * 12 + date.month - 1


def _month_key(index: int) -> str:
    return f"{index // 12:04d}-{index % 12 + 1:02d}"


def _read_signups() -> dict[str, datetime]:
    return {
        doc.id: datetime.fromtimestamp(doc.create_time.timestamp(), tz=timezone.utc)
        for doc in firestore.client().collection("user").select([]).stream()
        if doc.create_time
    }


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


def compute_retention_stats(now: datetime | None = None) -> dict:
    now = now or datetime.now(timezone.utc)
    window = timedelta(days=WINDOW_DAYS)
    repeatWindow = timedelta(days=REPEAT_WINDOW_DAYS)

    signups = _read_signups()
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
