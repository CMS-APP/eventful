import json
import os
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from src.sdk.integrations.http_client import get

API_BASE = "https://api.revenuecat.com/v2"
CHARTS = ["churn", "trial_conversion_rate", "conversion_to_paying"]
SAMPLE_VALUES = 12


def _request(path: str, apiKey: str, params: dict | None = None) -> dict:
    response = get(
        f"{API_BASE}{path}", headers={"Authorization": f"Bearer {apiKey}"}, params=params
    )
    if not response.ok:
        return {"error": response.status_code, "body": response.text[:500]}
    return response.json()


def _monthly_resolution(options: dict) -> str | None:
    for resolution in options.get("resolutions", []):
        if "month" in str(resolution.get("display_name", "")).lower():
            return resolution.get("id")
    return None


def main():
    apiKey = os.environ.get("REVENUECAT_SECRET_API_KEY")
    projectId = os.environ.get("REVENUECAT_PROJECT_ID")
    if not apiKey or not projectId:
        sys.exit(
            "Load python/.secret.local first (needs REVENUECAT_SECRET_API_KEY and _PROJECT_ID)."
        )

    end = datetime.now(timezone.utc)
    start = end - timedelta(days=180)

    for chart in CHARTS:
        print(f"\n===== {chart} =====")
        options = _request(f"/projects/{projectId}/charts/{chart}/options", apiKey)
        print(
            "options:",
            json.dumps(
                {
                    "resolutions": options.get("resolutions"),
                    "user_selectors": options.get("user_selectors"),
                    "error": options.get("error"),
                    "body": options.get("body"),
                },
                indent=1,
            ),
        )

        params = {
            "start_date": start.strftime("%Y-%m-%d"),
            "end_date": end.strftime("%Y-%m-%d"),
            "currency": "GBP",
        }
        if resolution := _monthly_resolution(options):
            params["resolution"] = resolution

        data = _request(f"/projects/{projectId}/charts/{chart}", apiKey, params)
        print(
            "chart:",
            json.dumps(
                {
                    "error": data.get("error"),
                    "body": data.get("body"),
                    "display_type": data.get("display_type"),
                    "resolution": data.get("resolution"),
                    "measures": data.get("measures"),
                    "periods": (data.get("periods") or [])[:4],
                    "yaxis": data.get("yaxis"),
                    "summary": data.get("summary"),
                    "user_selectors": data.get("user_selectors"),
                    "unsupported_params": data.get("unsupported_params"),
                    "values_sample": (data.get("values") or [])[:SAMPLE_VALUES],
                    "values_count": len(data.get("values") or []),
                },
                indent=1,
                default=str,
            ),
        )


if __name__ == "__main__":
    main()
