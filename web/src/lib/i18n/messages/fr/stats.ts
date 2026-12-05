export const stats = {
  common: {
    backToAdmin: "Retour au panneau d'administration",
    adminRequiredTitle: "Accès administrateur requis",
    adminRequiredMessage:
      "Cette page est réservée aux administrateurs. Contactez un administrateur si vous pensez devoir y avoir accès.",
    unknown: "Inconnu"
  },
  unauthorized: {
    eyebrow: "Accès restreint",
    title: "Accès refusé",
    message: "Vous n'avez pas l'autorisation d'accéder à cette page.",
    back: "Retour au compte"
  },
  overview: {
    title: "Statistiques de l'app",
    subtitle: "Revenus, utilisation et entonnoirs",
    appFeedback: "Avis sur l'app",
    viewAll: "Tout voir",
    totalUsers: "Utilisateurs",
    onlineNow: "{{number}} en ligne ces 30 dernières min",
    revenue: "Revenus",
    goals: "Objectifs",
    mrr: "MRR (recettes)",
    activeSubscriptions_one: "{{number}} abonnement actif",
    activeSubscriptions_other: "{{number}} abonnements actifs",
    noSubscriptionData:
      "Aucune donnée d'abonnement RevenueCat pour cette période.",
    subscribers: "Abonnés",
    proceedsPerDay: "Recettes par jour",
    growth: "Croissance",
    updatesDaily: "Mise à jour chaque jour à 12:00 UTC",
    dataLastUpdated: "Données mises à jour le {{date}}",
    usersGained: "Nouveaux utilisateurs",
    timeFrame: "Période",
    interval: "Intervalle",
    notEnoughGain:
      "Pas encore assez d'historique pour afficher la croissance sur cette période.",
    newUsersPerDay: "Nouveaux utilisateurs par jour",
    newUsersEmpty:
      "Pas encore d'historique des nouveaux utilisateurs — le suivi quotidien a commencé aujourd'hui. Revenez demain pour voir la tendance.",
    newUsersRolling: "Nouveaux utilisateurs par mois (glissant)",
    rollingEmpty:
      "Il faut 30 jours d'historique pour calculer une tendance mensuelle glissante. Revenez dans un mois.",
    dau: "Utilisateurs actifs par jour",
    mau: "Utilisateurs actifs par mois",
    activityEmpty:
      "Pas encore d'historique d'activité — le suivi quotidien a commencé aujourd'hui. Revenez demain pour voir la tendance.",
    acquisitionFunnel: "Entonnoir d'acquisition",
    acquisitionSteps: "Téléchargements → Inscription → Onboarding",
    paywallFunnel: "Entonnoir de conversion paywall",
    paywallSteps: "Vu → Acheté",
    featureUsage: "Utilisation des fonctionnalités",
    featureUsageSubtitle:
      "Actions les plus utilisées par domaine · 30 derniers jours",
    topFeatures: "Fonctionnalités principales"
  },
  ranges: {
    lastMonth: "Dernier mois",
    last3Months: "3 derniers mois",
    last6Months: "6 derniers mois",
    last12Months: "12 derniers mois",
    allTime: "Depuis le début"
  },
  intervals: {
    day: "Quotidien",
    week: "Hebdomadaire",
    month: "Mensuel",
    quarter: "Trimestriel"
  },
  charts: {
    noFunnelData:
      "Aucune donnée d'entonnoir Firebase Analytics pour cette période.",
    ofPreviousStep: "{{percent}} de l'étape précédente",
    noFeatureData:
      "Aucune donnée d'utilisation Firebase Analytics pour cette période.",
    featureTooltip: "{{uses}} utilisations · {{users}} utilisateurs",
    projectedTooltip: "Prévision : ~{{value}}",
    projectedSummary: "~{{value}} prévus",
    noSignInData: "Aucune donnée de connexion pour l'instant.",
    loadingMap: "Chargement de la carte...",
    mapUsers_one: "{{number}} utilisateur",
    mapUsers_other: "{{number}} utilisateurs",
    noUsers: "Aucun utilisateur"
  },
  deviceTypes: {
    phone: "Téléphone",
    tablet: "Tablette",
    desktop: "Ordinateur",
    tv: "TV",
    unknown: "Inconnu"
  },
  authProviders: {
    email: "E-mail",
    apple: "Apple",
    google: "Google"
  },
  goals: {
    title: "Objectifs de revenus",
    subtitle:
      "Projections linéaires pour atteindre {{target}}/mois de MRR (recettes), selon la tendance de chaque horizon ci-dessous.",
    crunching: "Calcul en cours...",
    currentMrr: "MRR actuel",
    target: "Objectif",
    remaining: "Restant",
    notEnoughHistory:
      "Pas encore assez d'historique RevenueCat pour projeter une tendance.",
    horizon: "Horizon",
    growthPerMonth: "Croissance / mois",
    timeRemaining: "Temps restant",
    projectedDate: "Date prévue",
    notOnTrack: "Pas en bonne voie",
    targetReached: "Objectif atteint",
    months: "{{value}} mois",
    notEnoughData: "Pas assez de données pour cet horizon"
  },
  horizons: {
    allTime: "Depuis le début",
    months12: "12 mois",
    months6: "6 mois",
    months3: "3 mois",
    month1: "1 mois"
  },
  users: {
    title: "Statistiques utilisateurs",
    subtitle_one:
      "Répartition par plateforme, version, région et appareil ({{number}} utilisateur actif ces 90 derniers jours)",
    subtitle_other:
      "Répartition par plateforme, version, région et appareil ({{number}} utilisateurs actifs ces 90 derniers jours)",
    loading: "Chargement des statistiques...",
    platform: "Plateforme",
    deviceType: "Type d'appareil",
    appVersion: "Version de l'app",
    signInMethod: "Méthode de connexion",
    byCountry: "Utilisateurs par pays",
    totalAsOf: "{{total}} utilisateurs au total au {{date}}"
  },
  feedback: {
    loading: "Chargement des avis...",
    title: "Avis sur l'app",
    subtitle: "Tous les avis envoyés par les utilisateurs",
    empty: "Aucun avis pour l'instant.",
    deleteConfirm: "Supprimer cet avis ? Cette action est irréversible.",
    deleteFailed: "Impossible de supprimer l'avis. Veuillez réessayer.",
    deleteTitle: "Supprimer l'avis",
    anonymous: "Anonyme",
    typeNewFeature: "Nouvelle fonctionnalité",
    typeBugReport: "Signalement de bug"
  }
};
