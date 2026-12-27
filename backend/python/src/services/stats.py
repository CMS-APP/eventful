from src.sdk.analytics.ga4 import realtime_active_users
from src.sdk.firebase.retention import latest_retention_stats
from src.sdk.firebase.users import daily_user_stats
from src.utils.endpoints import endpoint
from src.utils.https import response


@endpoint("GET", admin=True)
def handle_retention_stats_request(body):
    if not (stats := latest_retention_stats()):
        return response("No retention stats yet", status=404)
    return response(stats, 200)


@endpoint("GET", admin=True)
def handle_daily_users_request(body):
    days = int(body.get("days", 90))
    try:
        return response({"history": daily_user_stats(days)}, 200)
    except Exception as exc:
        print(f"Daily user stats report failed: {exc}")
        return response("Failed to fetch daily user stats", status=502)


@endpoint("GET", admin=True)
def handle_realtime_users_request(body, property_id):
    return response({"activeUsers": realtime_active_users(property_id)}, 200)
