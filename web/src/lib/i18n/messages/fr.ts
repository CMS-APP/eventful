import type { Messages } from "./en";

export const fr: Messages = {
  account: {
    title: "Compte",
    subtitle: "Gérez vos réglages et préférences",
    profileTitle: "Informations du profil",
    email: "E-mail",
    name: "Nom",
    username: "Nom d'utilisateur",
    notSet: "Non renseigné",
    dangerZone: "Zone sensible",
    deleteAccount: "Supprimer le compte",
    deleteDescription:
      "Cette action est irréversible. Saisissez votre mot de passe pour confirmer la suppression définitive de votre compte et de toutes les données associées.",
    passwordRequired:
      "Veuillez saisir votre mot de passe pour confirmer la suppression du compte.",
    incorrectPassword: "Mot de passe incorrect. Veuillez réessayer.",
    passwordLabel: "Mot de passe",
    passwordPlaceholder: "Saisissez votre mot de passe",
    cancel: "Annuler"
  },
  common: {
    loading: "Chargement...",
    backToLogin: "Retour à la connexion",
    getTheApp: "Téléchargez l'app",
    showPassword: "Afficher le mot de passe",
    hidePassword: "Masquer le mot de passe",
    home: "Accueil",
    installTitle: "Téléchargez l'app Eventful",
    installSubtitle:
      "Organisez des événements, invitez vos amis et partagez vos photos, le tout dans une seule app."
  },
  forgotPassword: {
    recaptchaRequired: "Veuillez compléter la vérification reCAPTCHA",
    emailRequired: "Veuillez saisir votre adresse e-mail",
    success:
      "Si votre adresse e-mail est enregistrée, vous recevrez un lien de réinitialisation.",
    tooManyRequests: "Trop de demandes. Veuillez réessayer plus tard.",
    genericError: "Une erreur s'est produite. Veuillez réessayer plus tard.",
    eyebrow: "Récupération du compte",
    titleLine1: "De retour à la fête",
    titleLine2: "dans une minute.",
    description: "Vos événements, invités et galeries sont toujours là.",
    formTitle: "Mot de passe oublié",
    formSubtitle:
      "Saisissez votre adresse e-mail et nous vous enverrons un lien pour réinitialiser votre mot de passe.",
    emailLabel: "E-mail",
    emailPlaceholder: "E-mail",
    submit: "Envoyer le lien",
    remembered: "Vous vous en souvenez ?"
  },
  gallery: {
    invalidLink: "Lien de galerie non valide",
    loadFailed: "Impossible de charger les photos de la galerie",
    linkCopied: "Lien de la galerie copié",
    copyFailed: "Impossible de copier le lien de la galerie",
    loading: "Chargement de la galerie...",
    returnHome: "Retour à l'accueil",
    creatingZip: "Création du fichier zip... {{progress}} %",
    badge: "Galerie du photomaton",
    titleFallback: "Galerie de l'événement",
    hostedBy: "ORGANISÉ PAR {{host}}",
    photoCount_one: "{{count}} PHOTO",
    photoCount_other: "{{count}} PHOTOS",
    downloadAll: "Tout télécharger",
    share: "Partager la galerie",
    emptyTitle: "Aucune photo dans cette galerie pour l'instant",
    emptySubtitle: "Les photos apparaîtront ici dès qu'elles seront envoyées",
    downloadFailed: "Impossible de télécharger la photo. Veuillez réessayer.",
    photoAlt: "Photo de la galerie {{number}}",
    downloadPhoto: "Télécharger la photo",
    metaTitle: "{{eventTitle}} - Galerie photo",
    metaTitleFallback: "Galerie photo de l'événement",
    metaDescription:
      "Découvrez les photos de l'événement de {{hostName}}, partagées via Eventful.",
    metaDescriptionFallback:
      "Découvrez les photos de l'événement, partagées via Eventful."
  },
  header: {
    account: "Compte",
    stats: "Statistiques",
    menu: "Menu",
    logOut: "Se déconnecter",
    logOutConfirm: "Voulez-vous vraiment vous déconnecter ?"
  },
  notFound: {
    eyebrow: "Erreur 404",
    title: "Page introuvable",
    message:
      "La page que vous recherchez n'existe pas ou a peut-être été déplacée.",
    returnHome: "Retour à l'accueil",
    goBack: "Retour"
  },
  resetPassword: {
    checking: "Vérification de votre lien...",
    invalidLink: "Ce lien de réinitialisation n'est pas valide.",
    expiredLink: "Ce lien de réinitialisation a expiré ou a déjà été utilisé.",
    eyebrow: "Sécurité du compte",
    expiredTitleLine1: "Lien expiré,",
    expiredTitleLine2: "on réessaie.",
    expiredDescription:
      "Pour votre sécurité, les liens de réinitialisation ne fonctionnent qu'une fois et expirent au bout d'un certain temps.",
    expiredHeading: "Lien expiré",
    requestNewLink: "Demander un nouveau lien",
    titleLine1: "Nouveau départ,",
    titleLine2: "même fête géniale.",
    description:
      "Choisissez un nouveau mot de passe pour retrouver l'accès à votre compte sur tous vos appareils.",
    updatedTitle: "Mot de passe mis à jour",
    updatedMessage:
      "Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.",
    formTitle: "Réinitialiser le mot de passe",
    formSubtitle: "Choisissez un nouveau mot de passe pour votre compte",
    newPasswordLabel: "Nouveau mot de passe",
    newPasswordPlaceholder: "Nouveau mot de passe",
    confirmLabel: "Confirmer le mot de passe",
    confirmPlaceholder: "Confirmez le nouveau mot de passe",
    mismatch: "Les mots de passe ne correspondent pas.",
    genericError:
      "Impossible de réinitialiser votre mot de passe. Veuillez demander un nouveau lien.",
    submit: "Enregistrer le mot de passe"
  },
  rsvp: {
    meta: {
      title: "Vous êtes invité à {{eventName}}",
      eventFallback: "un événement",
      descriptionWithHost:
        "{{hostName}} vous a invité à un événement sur Eventful. Touchez pour répondre.",
      description:
        "Vous avez été invité à un événement sur Eventful. Touchez pour répondre."
    },
    invite: {
      eyebrow: "Vous êtes invité",
      hostedBy: "Organisé par",
      eventFallback: "Événement",
      dateLabel: "Date",
      locationLabel: "Lieu",
      noAddress: "Pas encore d'adresse",
      sentBy:
        "Cette invitation vous a été envoyée par {{hostName}} via Eventful",
      hostFallback: "L'hôte"
    },
    guests: {
      label: "Liste des invités",
      going: "Présent",
      maybe: "Peut-être",
      declined: "Absent",
      hide: "Masquer",
      seeWhosGoing: "Voir qui vient",
      noReplies: "Pas encore de réponses"
    },
    form: {
      question: "Serez-vous là ?",
      subtitle: "{{hostName}} verra votre réponse immédiatement",
      accept: "Accepter",
      maybe: "Peut-être",
      decline: "Refuser",
      nameLabel: "Nom",
      namePlaceholder: "Nom",
      emailLabel: "E-mail",
      emailPlaceholder: "E-mail",
      optional: "facultatif",
      nameRequired: "Veuillez saisir votre nom.",
      emailInvalid: "Veuillez saisir une adresse e-mail valide.",
      responseRequired: "Veuillez choisir une réponse.",
      recaptchaFailed: "Échec du reCAPTCHA. Veuillez réessayer.",
      genericError:
        "Un problème est survenu lors de l'envoi de votre réponse. Veuillez réessayer.",
      cooldown:
        "Vous venez de répondre. Vous pourrez modifier votre réponse dans {{minutes}} min.",
      recorded: "Merci ! Votre réponse a bien été envoyée.",
      updated: "Votre réponse a été mise à jour.",
      sending: "Envoi",
      reply: "Répondre",
      footnote:
        "Vous pouvez modifier votre réponse jusqu'au début de l'événement"
    }
  },
  signIn: {
    invalidCredentials: "Adresse e-mail ou mot de passe incorrect",
    googleFailed: "Impossible de se connecter avec Google",
    appleFailed: "Impossible de se connecter avec Apple",
    eyebrow: "L'organisateur d'événements ultime",
    titleLine1: "Organisez facilement,",
    titleLine2: "partagez avec joie.",
    description:
      "Eventful se vit dans l'app : profitez de toute l'expérience, des invitations au photomaton, sur votre téléphone.",
    formTitle: "Bon retour parmi nous",
    formSubtitle: "Connectez-vous pour accéder à votre compte",
    emailLabel: "E-mail",
    emailPlaceholder: "E-mail",
    passwordLabel: "Mot de passe",
    passwordPlaceholder: "Mot de passe",
    forgotPassword: "Mot de passe oublié ?",
    submit: "Se connecter",
    orContinueWith: "Ou continuer avec"
  },
  stats: {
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
  },
  validation: {
    passwordRules:
      "Le mot de passe doit contenir au moins 8 caractères, dont un chiffre, une lettre et un caractère spécial."
  },
  verifyEmail: {
    verifyingTitle: "Vérification...",
    verifyingMessage:
      "Patientez pendant que nous vérifions votre adresse e-mail.",
    successTitle: "E-mail vérifié !",
    successMessage:
      "Votre adresse e-mail a bien été vérifiée. Vous pouvez maintenant retourner dans l'app et commencer à l'utiliser.",
    failedTitle: "Échec de la vérification",
    invalidLink: "Ce lien de vérification n'est pas valide.",
    expiredLink: "Ce lien de vérification a expiré ou a déjà été utilisé."
  }
};
