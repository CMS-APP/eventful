import time
from datetime import datetime, timezone

import requests
from mailjet_rest import Client

from src.sdk.firebase.users import get_user_info, get_verified_email
from src.templates.feedback import feedback_email_template
from src.templates.feedback_confirmation import (
    feedback_confirmation_email_subject,
    feedback_confirmation_email_template,
)
from src.templates.forgot_password import forgot_password_template
from src.templates.messages import FORGOT_PASSWORD_COPY, VERIFY_EMAIL_COPY
from src.templates.verify_email import verify_email_template
from src.utils.language import resolve_language

FROM_EMAIL = "no-reply@eventfulapp.com"
FROM_NAME = "Eventful Support"
REPLY_TO = "help@eventfulapp.com"
MJ_API_URL = "https://api.mailjet.com"
PAGE_SIZE = 1000
BLOCKED_STATS = ("SpamComplaintCount", "HardBouncedCount", "BlockedCount", "UnsubscribedCount")


def _client(mj_api_key, mj_secret) -> Client:
    return Client(auth=(mj_api_key.value, mj_secret.value), version="v3")


def send_verification_email(mj_api_key, mj_secret, to, verification_link, language) -> None:
    client = _client(mj_api_key, mj_secret)
    payload = {
        "FromEmail": FROM_EMAIL,
        "FromName": FROM_NAME,
        "ReplyTo": REPLY_TO,
        "Recipients": [{"Email": to, "Name": to}],
        "Subject": VERIFY_EMAIL_COPY[language]["subject"],
        "Html-part": verify_email_template(verification_link, language),
        "Mj-trackclick": 1,
    }

    try:
        client.send.create(data=payload)
    except requests.exceptions.ConnectionError:
        print("Mailjet connection reset - retrying once...")
        time.sleep(1)
        try:
            client.send.create(data=payload)
        except requests.exceptions.ConnectionError as retry_exc:
            print(f"Mailjet retry failed: {retry_exc}")
            raise RuntimeError("Mailjet connection reset after retry") from retry_exc


def send_forgot_password_email(mj_api_key, mj_secret, to, forgot_password_link, language) -> None:
    client = _client(mj_api_key, mj_secret)
    client.send.create(
        data={
            "FromEmail": FROM_EMAIL,
            "FromName": FROM_NAME,
            "ReplyTo": REPLY_TO,
            "Recipients": [{"Email": to, "Name": to}],
            "Subject": FORGOT_PASSWORD_COPY[language]["subject"],
            "Html-part": forgot_password_template(forgot_password_link, language),
        }
    )


def send_feedback_email(mj_api_key, mj_secret, feedback_data) -> None:
    client = _client(mj_api_key, mj_secret)
    client.send.create(
        data={
            "FromEmail": FROM_EMAIL,
            "FromName": FROM_NAME,
            "Recipients": [
                {"Email": "help@eventfulapp.com", "Name": "Eventful Support"},
                {"Email": "christopher.sharp@hotmail.co.uk", "Name": "Chris Sharp"},
                {"Email": "harrietrparsons@hotmail.com", "Name": "Harriet Parsons"},
            ],
            "Subject": "New Feedback Received",
            "Html-part": feedback_email_template(feedback_data),
        }
    )


def send_feedback_confirmation_email(mj_api_key, mj_secret, feedback_data) -> None:
    if not (email := feedback_data.get("verifiedEmail")):
        return

    name = feedback_data.get("name")
    username = feedback_data.get("username")
    type_ = feedback_data.get("type")
    language = feedback_data["language"]
    recipient_name = name or username or email

    client = _client(mj_api_key, mj_secret)
    client.send.create(
        data={
            "FromEmail": FROM_EMAIL,
            "FromName": FROM_NAME,
            "ReplyTo": REPLY_TO,
            "Recipients": [{"Email": email, "Name": recipient_name}],
            "Subject": feedback_confirmation_email_subject(type_, language),
            "Html-part": feedback_confirmation_email_template(feedback_data, language),
        }
    )


def _build_feedback_data(raw_data):
    timestamp = raw_data.get("timestamp") or datetime.now(timezone.utc)

    uid = raw_data.get("userId")
    user = (get_user_info(uid) if uid else None) or {}
    verifiedEmail = get_verified_email(uid) if uid else None

    return {
        "message": raw_data.get("message") or "",
        "email": verifiedEmail or "",
        "verifiedEmail": verifiedEmail,
        "name": user.get("name") or "",
        "type": raw_data.get("type") or "general",
        "username": user.get("username") or "Anonymous",
        "timestamp": timestamp.isoformat(),
        "language": resolve_language(raw_data.get("language"), user),
    }


def send_feedback_emails(mj_api_key, mj_secret, feedback_id, raw_data) -> None:
    data = _build_feedback_data(raw_data)
    send_feedback_email(mj_api_key, mj_secret, data)
    send_feedback_confirmation_email(mj_api_key, mj_secret, data)
    print(f"Feedback emails sent for document: {feedback_id}")


def get_pages(auth, endpoint):
    results = []
    offset = 0
    while page := get_page(auth, endpoint, offset):
        results.extend(page)
        offset += PAGE_SIZE
    return results


def get_page(auth, endpoint, offset):
    url = f"{MJ_API_URL}/v3/REST/{endpoint}"
    params = {"Limit": PAGE_SIZE, "Offset": offset}
    response = requests.get(url, auth=auth, params=params, timeout=30)
    response.raise_for_status()
    return response.json()["Data"]


def delete_contact(auth, contact):
    url = f"{MJ_API_URL}/v4/contacts/{contact['ID']}"
    requests.delete(url, auth=auth, timeout=30)


def delete_all_contacts(mj_api_key, mj_secret):
    auth = (mj_api_key.value, mj_secret.value)
    contact_stats = get_pages(auth, "contactstatistics")
    contacts = get_pages(auth, "contact")
    suppressed = [s for s in contact_stats if any(s[name] > 0 for name in BLOCKED_STATS)]
    suppressed_ids = {s["ContactID"] for s in suppressed}
    deletable_contacts = [c for c in contacts if c["ID"] not in suppressed_ids]
    for contact in deletable_contacts:
        delete_contact(auth, contact)
