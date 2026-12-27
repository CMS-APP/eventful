from src.sdk.integrations.revenuecat import subscription_stats
from src.utils.endpoints import endpoint
from src.utils.https import response


@endpoint("GET", admin=True)
def handle_subscriptions_request(body, apiKey, projectId):
    days = int(body.get("days", 30))

    try:
        return response(subscription_stats(projectId, apiKey, days), 200)
    except Exception as exc:
        print(f"RevenueCat charts fetch failed: {exc}")
        return response({"error": "Failed to fetch RevenueCat data"}, status=502)
