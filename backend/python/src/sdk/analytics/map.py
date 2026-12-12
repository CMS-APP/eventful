FEATURE_DOMAINS = [
    {
        "id": "events",
        "label": "Events",
        "events": [
            "event_created",
            "event_list_item_added",
            "event_budget_item_added",
            "event_location_searched",
            "event_location_selected",
            "event_timeline_item_toggled",
        ],
    },
    {
        "id": "invites",
        "label": "Invites & Guests",
        "events": ["invite_sent", "invite_response_changed", "invite_link_copied"],
    },
    {
        "id": "contacts",
        "label": "Contacts",
        "events": ["contacts_search_performed", "user_followed"],
    },
    {
        "id": "photo_booth",
        "label": "Photo Booth",
        "events": [
            "photo_booth_session_started",
            "photo_booth_photo_shared",
            "photo_booth_photo_saved",
            "photo_booth_photos_uploaded",
        ],
    },
]

FUNNELS = {
    "onboarding": [
        {"id": "downloads", "label": "Downloads", "event": "first_open"},
        {
            "id": "sign_in_viewed",
            "label": "Sign in screen viewed",
            "event": "screen_view",
            "screen_name": "SignIn",
        },
        {"id": "signup", "label": "Signup", "event": "auth_sign_up"},
        {
            "id": "onboarding_started",
            "label": "Onboarding started",
            "event": "onboarding_started",
        },
        {
            "id": "onboarding_completed",
            "label": "Onboarding completed",
            "event": "onboarding_completed",
        },
    ],
    "paywall": [
        {
            "id": "paywall_viewed",
            "label": "Paywall viewed",
            "event": "screen_view",
            "screen_name": "Paywall",
        },
        {
            "id": "subscribe_clicked",
            "label": "Subscribe button clicked",
            "event": "subscribe_button_clicked",
        },
        {
            "id": "purchased",
            "label": "Purchase completed",
            "event": "subscription_purchased",
        },
    ],
}
