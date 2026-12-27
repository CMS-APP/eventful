from src.sdk.integrations.algolia import search_users
from src.utils.endpoints import endpoint
from src.utils.https import response


@endpoint("POST", app_check=True)
def handle_search_users_request(body, algolia_app_id, algolia_api_key):
    query = body["q"]
    limit = int(body.get("limit", 20))
    page = int(body.get("page", 0))

    try:
        return response(search_users(algolia_app_id, algolia_api_key, query, limit, page), 200)
    except Exception as exc:
        print(f"Algolia user search error: {exc}")
        return response("Search failed", 500)
