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
    adminUserDetail,
    adminUserSearch,
    appVersions,
    dailyUserStats,
    eventGuestList,
    forgotPassword,
    galleryInfo,
    isAdmin,
    locationSearch,
    realtimeUsers,
    respondToEvent,
    respondToInvite,
    retentionStats,
    searchUsers,
    sendInvite,
    sendVerificationEmail,
    setUsername,
    subscriptionStats,
)
from src.functions.scheduled_handlers import (
    deleteMailjetContacts,
    snapshotRetentionStats,
    snapshotUserStats,
)

initialize_app()
