from firebase_functions import scheduler_fn

from src.config import MJ_API_KEY, MJ_SECRET
from src.sdk.firebase.retention import snapshot_retention_stats
from src.sdk.firebase.users import (
    snapshot_active_users,
    snapshot_total_users,
    snapshot_users_by_country,
)
from src.sdk.integrations.mailjet import delete_all_contacts


@scheduler_fn.on_schedule(schedule="0 0 * * *", timezone=scheduler_fn.Timezone("UTC"))
def snapshotActiveUsers(_event):
    snapshot_active_users()


@scheduler_fn.on_schedule(schedule="0 0 * * *", timezone=scheduler_fn.Timezone("UTC"))
def snapshotTotalUsers(_event):
    snapshot_total_users()


@scheduler_fn.on_schedule(schedule="0 0 * * *", timezone=scheduler_fn.Timezone("UTC"))
def snapshotUsersByCountry(_event):
    snapshot_users_by_country()


@scheduler_fn.on_schedule(schedule="0 0 * * *", timezone=scheduler_fn.Timezone("UTC"))
def snapshotRetentionStats(_event):
    snapshot_retention_stats()


@scheduler_fn.on_schedule(
    schedule="0 0 * * *",
    timezone=scheduler_fn.Timezone("UTC"),
    secrets=[MJ_API_KEY, MJ_SECRET],
    timeout_sec=1800,
)
def deleteMailjetContacts(_event):
    delete_all_contacts(MJ_API_KEY, MJ_SECRET)
