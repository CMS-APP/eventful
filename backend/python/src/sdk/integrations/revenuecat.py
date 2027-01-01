import json
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

from src.sdk.integrations.http_client import get

REVENUECAT_API_BASE = "https://api.revenuecat.com/v2"
PRIMARY_MEASURE_INDEX = 0
MONTHLY_RESOLUTION = "2"
MONTHLY_HISTORY_DAYS = 365
CONVERSION_TIMEFRAME = "7_days"


def _extract_points(raw) -> list[dict]:
    values = raw.get("values", []) if isinstance(raw, dict) else []
    points = [
        {
            "date": datetime.fromtimestamp(entry.get("cohort", 0), tz=timezone.utc).strftime(
                "%Y-%m-%d"
            ),
            "value": entry.get("value", 0) if isinstance(entry.get("value"), (int, float)) else 0,
        }
        for entry in values
        if isinstance(entry, dict) and entry.get("measure") == PRIMARY_MEASURE_INDEX
    ]
    return sorted(points, key=lambda point: point["date"])


def fetch_chart(
    chart_name: str,
    project_id: str,
    api_key: str,
    start_date: str,
    end_date: str,
    selectors: dict | None = None,
):
    params = {
        "start_date": start_date,
        "end_date": end_date,
        "resolution": "day",
        "currency": "GBP",
    }
    if selectors:
        params["selectors"] = json.dumps(selectors)

    response = get(
        f"{REVENUECAT_API_BASE}/projects/{project_id}/charts/{chart_name}",
        headers={"Authorization": f"Bearer {api_key}"},
        params=params,
    )
    if not response.ok:
        raise Exception(
            f"RevenueCat {chart_name} chart failed: {response.status_code} {response.text}"
        )
    return _extract_points(response.json())


def fetch_monthly_measures(
    chart_name: str,
    project_id: str,
    api_key: str,
    start_date: str,
    end_date: str,
    selectors: dict | None = None,
) -> list[dict]:
    params = {
        "start_date": start_date,
        "end_date": end_date,
        "resolution": MONTHLY_RESOLUTION,
    }
    if selectors:
        params["selectors"] = json.dumps(selectors)

    response = get(
        f"{REVENUECAT_API_BASE}/projects/{project_id}/charts/{chart_name}",
        headers={"Authorization": f"Bearer {api_key}"},
        params=params,
    )
    if not response.ok:
        raise Exception(
            f"RevenueCat {chart_name} chart failed: {response.status_code} {response.text}"
        )

    raw = response.json()
    measureNames = [measure.get("display_name") for measure in raw.get("measures", [])]
    byCohort: dict[int, dict] = {}
    for entry in raw.get("values", []):
        if not isinstance(entry, dict) or not isinstance(entry.get("measure"), int):
            continue
        if entry["measure"] >= len(measureNames):
            continue
        point = byCohort.setdefault(entry.get("cohort", 0), {"measures": {}, "incomplete": False})
        point["measures"][measureNames[entry["measure"]]] = entry.get("value", 0)
        point["incomplete"] = point["incomplete"] or bool(entry.get("incomplete"))

    return [
        {
            "date": datetime.fromtimestamp(cohort, tz=timezone.utc).strftime("%Y-%m-%d"),
            "incomplete": point["incomplete"],
            "measures": point["measures"],
        }
        for cohort, point in sorted(byCohort.items())
    ]


def _measure(measures: dict, prefix: str) -> float:
    for name, value in measures.items():
        if name == prefix or name.startswith(f"{prefix} ("):
            return value if isinstance(value, (int, float)) else 0
    return 0


def fetch_churn(project_id: str, api_key: str, start_date: str, end_date: str) -> list[dict]:
    return [
        {
            "date": point["date"],
            "incomplete": point["incomplete"],
            "actives": _measure(point["measures"], "Actives"),
            "churned": _measure(point["measures"], "Churned Actives"),
            "churnRate": _measure(point["measures"], "Churn Rate"),
        }
        for point in fetch_monthly_measures("churn", project_id, api_key, start_date, end_date)
    ]


def fetch_conversion_to_paying(
    project_id: str, api_key: str, start_date: str, end_date: str
) -> list[dict]:
    return [
        {
            "date": point["date"],
            "incomplete": point["incomplete"],
            "newCustomers": _measure(point["measures"], "New Customers"),
            "payingCustomers": _measure(point["measures"], "Paying Customers"),
            "conversionRate": _measure(point["measures"], "Conversion Rate"),
        }
        for point in fetch_monthly_measures(
            "conversion_to_paying",
            project_id,
            api_key,
            start_date,
            end_date,
            selectors={"conversion_timeframe": CONVERSION_TIMEFRAME},
        )
    ]


def fetch_active_subscriptions(project_id: str, api_key: str):
    response = get(
        f"{REVENUECAT_API_BASE}/projects/{project_id}/metrics/overview",
        headers={"Authorization": f"Bearer {api_key}"},
    )
    if not response.ok:
        raise Exception(
            f"RevenueCat overview metrics failed: {response.status_code} {response.text}"
        )

    raw = response.json()
    metrics = raw.get("metrics", []) if isinstance(raw, dict) else []
    for metric in metrics:
        if isinstance(metric, dict) and metric.get("id") == "active_subscriptions":
            value = metric.get("value")
            return value if isinstance(value, (int, float)) else None
    return None


PERIODS = {
    "P1W": "weekly",
    "P1M": "monthly",
    "P3M": "quarterly",
    "P6M": "six-monthly",
    "P1Y": "annual",
}


def _rc_get(path: str, api_key: str):
    return get(
        f"{REVENUECAT_API_BASE}{path}",
        headers={"Authorization": f"Bearer {api_key}"},
    )


def _ms_to_iso(value) -> str | None:
    if not isinstance(value, (int, float)):
        return None
    return datetime.fromtimestamp(value / 1000, tz=timezone.utc).isoformat()


def _pick_subscription(items: list[dict]) -> dict | None:
    if not items:
        return None
    return max(items, key=lambda item: (bool(item.get("gives_access")), item.get("starts_at") or 0))


def _fetch_product(project_id: str, api_key: str, product_id: str | None) -> dict:
    if not product_id:
        return {}
    response = _rc_get(f"/projects/{project_id}/products/{product_id}", api_key)
    return response.json() if response.ok else {}


def fetch_customer_subscription(project_id: str, api_key: str, customer_id: str) -> dict | None:
    response = _rc_get(f"/projects/{project_id}/customers/{customer_id}/subscriptions", api_key)
    if response.status_code == 404:
        return None
    if not response.ok:
        raise Exception(
            f"RevenueCat customer subscriptions failed: {response.status_code} {response.text}"
        )

    if not (subscription := _pick_subscription(response.json().get("items", []))):
        return None

    product = _fetch_product(project_id, api_key, subscription.get("product_id"))
    duration = (product.get("subscription") or {}).get("duration")
    return {
        "status": subscription.get("status"),
        "givesAccess": bool(subscription.get("gives_access")),
        "willRenew": subscription.get("auto_renewal_status") == "will_renew",
        "store": subscription.get("store"),
        "environment": subscription.get("environment"),
        "product": product.get("display_name") or product.get("store_identifier"),
        "period": PERIODS.get(duration, duration),
        "startedAt": _ms_to_iso(subscription.get("starts_at")),
        "periodEndsAt": _ms_to_iso(subscription.get("current_period_ends_at")),
    }


def subscription_stats(project_id: str, api_key: str, days: int) -> dict:
    end = datetime.now(timezone.utc)
    start = end - timedelta(days=days)
    start_date = start.strftime("%Y-%m-%d")
    end_date = end.strftime("%Y-%m-%d")

    monthlyStart = (end - timedelta(days=MONTHLY_HISTORY_DAYS)).strftime("%Y-%m-%d")

    with ThreadPoolExecutor(max_workers=6) as executor:
        mrr_future = executor.submit(
            fetch_chart,
            "mrr",
            project_id,
            api_key,
            start_date,
            end_date,
            selectors={"revenue_type": "proceeds"},
        )
        proceeds_future = executor.submit(
            fetch_chart,
            "revenue",
            project_id,
            api_key,
            start_date,
            end_date,
            selectors={"revenue_type": "proceeds"},
        )
        actives_future = executor.submit(
            fetch_chart, "actives", project_id, api_key, start_date, end_date
        )
        active_subs_future = executor.submit(fetch_active_subscriptions, project_id, api_key)
        churn_future = executor.submit(fetch_churn, project_id, api_key, monthlyStart, end_date)
        conversion_future = executor.submit(
            fetch_conversion_to_paying, project_id, api_key, monthlyStart, end_date
        )
        mrr = mrr_future.result()
        proceeds = proceeds_future.result()
        actives = actives_future.result()
        active_subscriptions = active_subs_future.result()
        churn = churn_future.result()
        conversion = conversion_future.result()

    proceeds_by_date = {point["date"]: point["value"] for point in proceeds}
    actives_by_date = {point["date"]: point["value"] for point in actives}
    history = [
        {
            "date": point["date"],
            "mrr": point["value"],
            "proceeds": proceeds_by_date.get(point["date"], 0),
            "activeSubs": actives_by_date.get(point["date"], 0),
        }
        for point in mrr
    ]

    return {
        "history": history,
        "activeSubscriptions": active_subscriptions,
        "churn": churn,
        "conversionToPaying": conversion,
    }
