import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from src.sdk.analytics.stats import screen_view_stats


def main():
    if not (propertyId := os.environ.get("GA4_PROPERTY_ID")):
        sys.exit("GA4_PROPERTY_ID is not set. Load python/.secret.local first.")

    days = int(sys.argv[1]) if len(sys.argv) > 1 else 30
    limit = int(sys.argv[2]) if len(sys.argv) > 2 else 10

    if not (screens := screen_view_stats(propertyId, days, limit)):
        print(f"No screen views in the last {days} days.")
        return

    maxViews = max(screen["views"] for screen in screens)
    labelWidth = max(len(screen["label"]) for screen in screens)

    print(f"Most popular screens · last {days} days\n")
    for rank, screen in enumerate(screens, start=1):
        bar = "█" * max(round(screen["views"] / maxViews * 30), 1)
        print(
            f"{rank:>2}. {screen['label']:<{labelWidth}}  {bar:<30}  "
            f"{screen['views']:>8,} views  {screen['users']:>6,} users"
        )


if __name__ == "__main__":
    main()
