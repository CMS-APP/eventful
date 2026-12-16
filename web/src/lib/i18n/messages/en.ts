export const en = {
  account: {
    title: "Account",
    subtitle: "Manage your settings and preferences",
    profileTitle: "Profile Information",
    email: "Email",
    name: "Name",
    username: "Username",
    notSet: "Not set",
    dangerZone: "Danger Zone",
    deleteAccount: "Delete Account",
    deleteDescription:
      "This action cannot be undone. Please enter your password to confirm that you want to permanently delete your account and all associated data.",
    passwordRequired: "Please enter your password to confirm account deletion.",
    incorrectPassword: "Incorrect password. Please try again.",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter your password",
    cancel: "Cancel"
  },
  common: {
    loading: "Loading...",
    backToLogin: "Back To Login",
    getTheApp: "Get the app",
    showPassword: "Show password",
    hidePassword: "Hide password",
    home: "Home",
    installTitle: "Get the Eventful app",
    installSubtitle:
      "Plan events, invite friends, and share photos - all in one app."
  },
  forgotPassword: {
    recaptchaRequired: "Please complete the reCAPTCHA verification",
    emailRequired: "Please enter your email address",
    success:
      "If your email is registered, you will receive a password reset link.",
    tooManyRequests: "Too many requests. Please try again later.",
    genericError: "An error occurred. Please try again later.",
    eyebrow: "Account Recovery",
    titleLine1: "Back to the party",
    titleLine2: "in a minute.",
    description: "Your events, guests and galleries are all still here.",
    formTitle: "Forgot password",
    formSubtitle:
      "Enter your email address and we will send you a link to reset your password.",
    emailLabel: "Email",
    emailPlaceholder: "Email",
    submit: "Send Reset Link",
    remembered: "Remembered it?"
  },
  gallery: {
    invalidLink: "Invalid gallery link format",
    loadFailed: "Failed to load gallery images",
    linkCopied: "Gallery link copied to clipboard",
    copyFailed: "Failed to copy gallery link",
    loading: "Loading gallery...",
    returnHome: "Return to Home",
    creatingZip: "Creating gallery zip... {{progress}}%",
    badge: "Photo Booth Gallery",
    titleFallback: "Event Gallery",
    hostedBy: "HOSTED BY {{host}}",
    photoCount_one: "{{count}} PHOTO",
    photoCount_other: "{{count}} PHOTOS",
    downloadAll: "Download All",
    share: "Share Gallery",
    emptyTitle: "No photos in this gallery yet",
    emptySubtitle: "Photos will appear here once they are uploaded",
    downloadFailed: "Failed to download image. Please try again.",
    photoAlt: "Gallery photo {{number}}",
    downloadPhoto: "Download photo",
    metaTitle: "{{eventTitle}} - Photo Gallery",
    metaTitleFallback: "Event Photo Gallery",
    metaDescription:
      "See photos from {{hostName}}'s event, shared via Eventful.",
    metaDescriptionFallback: "See event photos shared via Eventful."
  },
  header: {
    account: "Account",
    stats: "Stats",
    menu: "Menu",
    logOut: "Log out",
    logOutConfirm: "Are you sure you want to log out?"
  },
  notFound: {
    eyebrow: "Error 404",
    title: "Page not found",
    message:
      "The page you're looking for doesn't exist or may have been moved.",
    returnHome: "Return home",
    goBack: "Go back"
  },
  resetPassword: {
    checking: "Checking your reset link...",
    invalidLink: "This password reset link is invalid.",
    expiredLink: "This password reset link has expired or was already used.",
    eyebrow: "Account Security",
    expiredTitleLine1: "Link Expired,",
    expiredTitleLine2: "Let's Try Again.",
    expiredDescription:
      "Password reset links only work once and expire after a while, for your security.",
    expiredHeading: "Link expired",
    requestNewLink: "Request a new link",
    titleLine1: "Fresh Start,",
    titleLine2: "Same Great Party.",
    description:
      "Choose a new password to get back into your account on all your devices.",
    updatedTitle: "Password updated",
    updatedMessage: "You can now sign in with your new password.",
    formTitle: "Reset password",
    formSubtitle: "Choose a new password for your account",
    newPasswordLabel: "New Password",
    newPasswordPlaceholder: "New password",
    confirmLabel: "Confirm Password",
    confirmPlaceholder: "Confirm new password",
    mismatch: "Passwords do not match.",
    genericError: "Could not reset your password. Please request a new link.",
    submit: "Set New Password"
  },
  rsvp: {
    meta: {
      title: "You're invited to {{eventName}}",
      eventFallback: "an event",
      descriptionWithHost:
        "{{hostName}} invited you to an event on Eventful. Tap to RSVP.",
      description: "You've been invited to an event on Eventful. Tap to RSVP."
    },
    invite: {
      eyebrow: "You're invited",
      hostedBy: "Hosted by",
      eventFallback: "Event",
      dateLabel: "Date",
      locationLabel: "Location",
      noAddress: "No address yet",
      sentBy: "This invite was sent to you by {{hostName}} through Eventful",
      hostFallback: "The host"
    },
    guests: {
      label: "Guest list",
      going: "Going",
      maybe: "Maybe",
      declined: "Declined",
      hide: "Hide",
      seeWhosGoing: "See who's going",
      noReplies: "No replies yet"
    },
    form: {
      question: "Will you be there?",
      subtitle: "{{hostName}} can see your reply straight away",
      accept: "Accept",
      maybe: "Maybe",
      decline: "Decline",
      nameLabel: "Name",
      namePlaceholder: "Name",
      emailLabel: "Email",
      emailPlaceholder: "Email",
      optional: "optional",
      nameRequired: "Please enter your name.",
      emailInvalid: "Please enter a valid email.",
      responseRequired: "Please select a response.",
      recaptchaFailed: "reCAPTCHA failed. Please try again.",
      genericError:
        "Something went wrong sending your reply. Please try again.",
      cooldown:
        "You've just replied. You can change your reply again in {{minutes}} min.",
      recorded: "Thanks! Your reply has been sent.",
      updated: "Your reply has been updated.",
      sending: "Sending",
      reply: "Reply",
      footnote: "You can change your reply until the event starts"
    }
  },
  signIn: {
    invalidCredentials: "Invalid email or password",
    googleFailed: "Unable to sign in with Google",
    appleFailed: "Unable to sign in with Apple",
    googleNoAccount:
      "There's no Eventful account for this Google account. Download the app to sign up first.",
    appleNoAccount:
      "There's no Eventful account for this Apple account. Download the app to sign up first.",
    eyebrow: "The Ultimate Event Planner",
    titleLine1: "Plan with Ease,",
    titleLine2: "Connect with Joy.",
    description:
      "Eventful lives in the app - get the full experience, from invites to the photo booth, on your phone.",
    formTitle: "Welcome Back",
    formSubtitle: "Sign in to access your account",
    emailLabel: "Email",
    emailPlaceholder: "Email",
    passwordLabel: "Password",
    passwordPlaceholder: "Password",
    forgotPassword: "Forgot Password?",
    submit: "Sign In",
    orContinueWith: "Or continue with"
  },
  stats: {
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
      subtitle: "Retention, growth, money and features",
      newHosts: "New hosts",
      newHostsHint:
        "Users who created their first event · last 30 days vs 30 before",
      activeHosts: "Monthly active hosts",
      activeHostsHint: "Hosts who created an event · last 30 days vs 30 before",
      repeatHostRate: "Repeat-host rate",
      repeatHostRateHint:
        "2nd event within 90 days · first events 3–6 months ago vs 3 months before",
      payingSubscribers: "Paying subscribers",
      payingSubscribersHint: "Active subscriptions · vs 30 days ago",
      mrr: "MRR",
      mrrHint: "Monthly recurring revenue (proceeds) · vs 30 days ago",
      points: "{{value}} pts",
      retention: "Retention",
      retentionSubtitle: "Are people coming back to plan another event?",
      cohortTable: "Cohort table",
      noRetentionData: "No retention stats saved yet.",
      growth: "Growth",
      growthSubtitle:
        "Which markets are growing, and is language holding anyone back?",
      signupsByCountry: "Signups by country",
      noCountryData: "No country stats saved yet.",
      unsupportedLanguages: "Unsupported languages",
      noLanguageData: "No language stats saved yet.",
      money: "Money",
      mrrTrend: "MRR · last 90 days",
      newUsersPerDay: "New users per day · last 90 days",
      retentionChart: "Retention",
      dailyActiveUsers: "Daily active users · last 90 days",
      noDailyUserData: "No daily user data yet from Firebase Analytics.",
      paywallFunnel: "Paywall funnel · last 30 days",
      noSubscriptionData:
        "No subscription data yet from RevenueCat for this range.",
      subscribers: "Subscribers",
      conversionToPaying: "Install → paid within 7 days",
      payingCustomers: "Paying customers",
      churnRate: "Monthly churn",
      churnedSubscriptions: "Churned subscriptions",
      features: "Features",
      featuresSubtitle:
        "Which features do hosts come back to, and which keep them around?",
      featureUsage: "Feature usage"
    },
    tables: {
      signupMonth: "Signup month",
      signups: "Signups",
      country: "Country",
      language: "Language",
      feature: "Feature",
      last30Days: "Last 30 days",
      change: "Change",
      allUsers: "All users",
      users30Days: "Users (30 days)",
      allTime: "All time"
    },
    charts: {
      noFunnelData:
        "No funnel data yet from Firebase Analytics for this range.",
      ofPreviousStep: "{{percent}} of previous step",
      noFeatureData:
        "No feature usage data yet from Firebase Analytics for this range.",
      noSignInData: "No sign-in data yet."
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
  },
  validation: {
    passwordRules:
      "Password must be at least 8 characters and contain one number, letter, and special character."
  },
  verifyEmail: {
    verifyingTitle: "Verifying...",
    verifyingMessage: "Hang on while we verify your email address.",
    successTitle: "Email Verified!",
    successMessage:
      "Your email has been successfully verified. You can now go back to the app and start using it.",
    failedTitle: "Verification Failed",
    invalidLink: "This verification link is invalid.",
    expiredLink: "This verification link has expired or was already used."
  }
};

export type Messages = typeof en;
