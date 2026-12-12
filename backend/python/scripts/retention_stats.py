import os
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from firebase_admin import initialize_app

from src.sdk.firebase.retention import compute_retention_stats, save_retention_stats

PROJECT_ID = "eventful-23690"


def _percent(rate: float | None) -> str:
    return "—" if rate is None else f"{rate * 100:.1f}%"


def _change(current: int, previous: int) -> str:
    if not previous:
        return ""
    return f"  ({(current - previous) / previous * 100:+.1f}% vs previous 30 days)"


def main():
    os.environ.setdefault("GOOGLE_CLOUD_PROJECT", PROJECT_ID)
    initialize_app(options={"projectId": PROJECT_ID})

    print("Reading users and events from production (read-only)...\n")
    startedAt = time.monotonic()
    stats = compute_retention_stats()
    elapsed = time.monotonic() - startedAt
    headline = stats["headline"]
    totals = stats["totals"]

    print(
        f"Totals: {totals['signups']:,} signups · {totals['hosts']:,} hosts"
        f" · {totals['events']:,} events\n"
    )
    print("Last 30 days")
    for key, label in [
        ("signups", "Signups"),
        ("newHosts", "New hosts"),
        ("activeHosts", "Active hosts"),
    ]:
        metric = headline[key]
        print(
            f"  {label:<14}{metric['current']:>7,}{_change(metric['current'], metric['previous'])}"
        )

    repeat = headline["repeatHostRate"]
    print(
        f"\nRepeat-host rate (first event 3–6 months ago): {_percent(repeat['current']['rate'])}"
        f" of {repeat['current']['hosts']:,} hosts"
        f"  (previous 3 months: {_percent(repeat['previous']['rate'])})"
    )

    print("\nCohorts: % of signups who created an event N months after signing up")
    print(f"  {'Month':<9}{'Signups':>9}" + "".join(f"{f'M{n}':>8}" for n in range(7)))
    for cohort in stats["cohorts"]:
        cells = "".join(f"{_percent(rate):>8}" for rate in cohort["retention"])
        print(f"  {cohort['month']:<9}{cohort['signups']:>9,}{cells}")

    countries = stats["countries"]
    print("\nTop countries by signups in the last 30 days")
    print(f"  {'Country':<9}{'Last 30d':>10}{'Prev 30d':>10}{'All users':>11}{'Ever hosted':>13}")
    for country in countries["top"]:
        print(
            f"  {country['region']:<9}{country['signups']['current']:>10,}"
            f"{country['signups']['previous']:>10,}{country['users']:>11,}"
            f"{_percent(country['hostRate']):>13}"
        )
    unknown = countries["unknown"]
    print(
        f"  Unknown country: {unknown['signups']:,} in the last 30 days,"
        f" {unknown['users']:,} overall"
    )

    languages = stats["languages"]
    shareNow = languages["unsupportedShare"]["current"]
    sharePrev = languages["unsupportedShare"]["previous"]
    print("\nPhone languages the app doesn't support (not en/fr/de)")
    print(
        f"  Last 30 days: {_percent(shareNow['rate'])} of signups"
        f" ({shareNow['unsupported']:,} of {shareNow['known']:,} with a known language)"
        f"  ·  previous 30 days: {_percent(sharePrev['rate'])}"
    )
    print(
        f"  Ever hosted: supported {_percent(languages['hostRate']['supported'])}"
        f" vs unsupported {_percent(languages['hostRate']['unsupported'])}"
    )
    print(f"  {'Language':<10}{'Last 30d':>10}{'Prev 30d':>10}{'All users':>11}{'Ever hosted':>13}")
    for language in languages["topUnsupported"]:
        print(
            f"  {language['language']:<10}{language['signups']['current']:>10,}"
            f"{language['signups']['previous']:>10,}{language['users']:>11,}"
            f"{_percent(language['hostRate']):>13}"
        )
    unknownLanguage = languages["unknown"]
    print(
        f"  Unknown language: {unknownLanguage['signups']:,} in the last 30 days,"
        f" {unknownLanguage['users']:,} overall"
    )

    limitNote = "within" if elapsed < 60 else "OVER"
    print(f"\nCalculated in {elapsed:.1f}s ({limitNote} the 60s scheduled-function limit)")

    if "--save" in sys.argv:
        save_retention_stats(stats)
        print("\nSaved to Firestore: retentionStats/latest")
    else:
        print(
            "\nNot saved. Re-run with --save to write retentionStats/latest for the stats-v2 page."
        )


if __name__ == "__main__":
    main()
