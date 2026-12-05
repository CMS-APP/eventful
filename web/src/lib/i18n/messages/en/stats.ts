export const stats = {
  common: {
    backToAdmin: "Back to Admin Panel",
    adminRequiredTitle: "Admin Access Required",
    adminRequiredMessage:
      "This page is restricted to administrators only. Please contact an administrator if you believe you should have access.",
    unknown: "Unknown"
  },
  unauthorized: {
    eyebrow: "Restricted",
    title: "Access Denied",
    message: "You don't have permission to access this page.",
    back: "Go back to account"
  },
  overview: {
    title: "App Statistics",
    subtitle: "Revenue, Usage, and Funnel Growth",
    appFeedback: "App Feedback",
    viewAll: "View all",
    totalUsers: "Total Users",
    onlineNow: "{{number}} online in the last 30 mins",
    revenue: "Revenue",
    goals: "Goals",
    mrr: "MRR (proceeds)",
    activeSubscriptions_one: "{{number}} active subscription",
    activeSubscriptions_other: "{{number}} active subscriptions",
    noSubscriptionData:
      "No subscription data yet from RevenueCat for this range.",
    subscribers: "Subscribers",
    proceedsPerDay: "Proceeds per day",
    growth: "Growth",
    updatesDaily: "Updates daily at 12:00 UTC",
    dataLastUpdated: "Data last updated {{date}}",
    usersGained: "Users gained",
    timeFrame: "Time frame",
    interval: "Interval",
    notEnoughGain:
      "Not enough user history yet to show gains for this time frame.",
    newUsersPerDay: "New users per day",
    newUsersEmpty:
      "No new-user history yet — daily tracking started today. Check back tomorrow to see the trend build up.",
    newUsersRolling: "New users per month (rolling)",
    rollingEmpty:
      "Needs 30 days of history to compute a rolling monthly trend. Check back once tracking has run for a month.",
    dau: "Daily active users",
    mau: "Monthly active users",
    activityEmpty:
      "No activity history yet — daily tracking started today. Check back tomorrow to see the trend build up.",
    acquisitionFunnel: "Acquisition funnel",
    acquisitionSteps: "Downloads → Signup → Onboarding",
    paywallFunnel: "Paywall conversion funnel",
    paywallSteps: "Viewed → Purchased",
    featureUsage: "Feature usage",
    featureUsageSubtitle: "Most-used actions by feature area · last 30 days",
    topFeatures: "Top features"
  },
  ranges: {
    lastMonth: "Last month",
    last3Months: "Last 3 months",
    last6Months: "Last 6 months",
    last12Months: "Last 12 months",
    allTime: "All time"
  },
  intervals: {
    day: "Daily",
    week: "Weekly",
    month: "Monthly",
    quarter: "Quarterly"
  },
  charts: {
    noFunnelData: "No funnel data yet from Firebase Analytics for this range.",
    ofPreviousStep: "{{percent}} of previous step",
    noFeatureData:
      "No feature usage data yet from Firebase Analytics for this range.",
    featureTooltip: "{{uses}} uses · {{users}} users",
    projectedTooltip: "Projected: ~{{value}}",
    projectedSummary: "~{{value}} projected",
    noSignInData: "No sign-in data yet.",
    loadingMap: "Loading map...",
    mapUsers_one: "{{number}} user",
    mapUsers_other: "{{number}} users",
    noUsers: "No users"
  },
  deviceTypes: {
    phone: "Phone",
    tablet: "Tablet",
    desktop: "Desktop",
    tv: "TV",
    unknown: "Unknown"
  },
  authProviders: {
    email: "Email",
    apple: "Apple",
    google: "Google"
  },
  goals: {
    title: "Revenue Goals",
    subtitle:
      "Linear projections for reaching {{target}}/mo in MRR (proceeds), based on the trend over each horizon below.",
    crunching: "Crunching the numbers...",
    currentMrr: "Current MRR",
    target: "Target",
    remaining: "Remaining",
    notEnoughHistory: "Not enough RevenueCat history yet to project a trend.",
    horizon: "Horizon",
    growthPerMonth: "Growth / month",
    timeRemaining: "Time remaining",
    projectedDate: "Projected date",
    notOnTrack: "Not on track",
    targetReached: "Target reached",
    months: "{{value}} months",
    notEnoughData: "Not enough data for this horizon"
  },
  horizons: {
    allTime: "All time",
    months12: "12 months",
    months6: "6 months",
    months3: "3 months",
    month1: "1 month"
  },
  users: {
    title: "User stats",
    subtitle_one:
      "Platform, version, region and device breakdown ({{number}} user active in the last 90 days)",
    subtitle_other:
      "Platform, version, region and device breakdown ({{number}} users active in the last 90 days)",
    loading: "Loading user stats...",
    platform: "Platform",
    deviceType: "Device type",
    appVersion: "App version",
    signInMethod: "Sign-in method",
    byCountry: "Users by country",
    totalAsOf: "{{total}} users total as of {{date}}"
  },
  feedback: {
    loading: "Loading feedback...",
    title: "App Feedback",
    subtitle: "All feedback submitted by users",
    empty: "No feedback yet.",
    deleteConfirm: "Delete this feedback? This cannot be undone.",
    deleteFailed: "Failed to delete feedback. Please try again.",
    deleteTitle: "Delete feedback",
    anonymous: "Anonymous",
    typeNewFeature: "New Feature",
    typeBugReport: "Bug Report"
  }
};
