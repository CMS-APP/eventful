from firebase_admin import initialize_app

from src.functions.firestore_handlers import (
    eventDeleted,
    inviteWritten,
    notificationWritten,
    sendFeedbackEmail,
    syncFollowers,
    syncFollowing,
)
from src.functions.http_handlers import (
    analyticsFeatureUsage,
    analyticsFunnel,
    analyticsRealtimeUsers,
    analyticsScreenViews,
    createNotification,
    eventGuestList,
    forgotPassword,
    galleryInfo,
    locationSearch,
    respondToEvent,
    retentionStats,
    searchUsers,
    sendVerificationEmail,
    subscriptionStats,
)
from src.functions.scheduled_handlers import (
    deleteMailjetContacts,
    snapshotActiveUsers,
    snapshotRetentionStats,
    snapshotTotalUsers,
    snapshotUsersByCountry,
)

initialize_app()
