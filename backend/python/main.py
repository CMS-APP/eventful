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
    eventGuestList,
    forgotPassword,
    galleryInfo,
    isAdmin,
    locationSearch,
    respondToEvent,
    respondToInvite,
    retentionStats,
    searchUsers,
    sendInvite,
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
