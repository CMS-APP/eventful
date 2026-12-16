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
    googleNoAccount:
      "Aucun compte Eventful n'est associé à ce compte Google. Téléchargez l'app pour vous inscrire d'abord.",
    appleNoAccount:
      "Aucun compte Eventful n'est associé à ce compte Apple. Téléchargez l'app pour vous inscrire d'abord.",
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
      subtitle: "Rétention, croissance, revenus et fonctionnalités",
      newHosts: "Nouveaux organisateurs",
      newHostsHint:
        "Utilisateurs ayant créé leur premier événement · 30 derniers jours vs les 30 précédents",
      activeHosts: "Organisateurs actifs par mois",
      activeHostsHint:
        "Organisateurs ayant créé un événement · 30 derniers jours vs les 30 précédents",
      repeatHostRate: "Taux d'organisateurs récurrents",
      repeatHostRateHint:
        "2e événement sous 90 jours · premiers événements il y a 3 à 6 mois vs les 3 mois précédents",
      payingSubscribers: "Abonnés payants",
      payingSubscribersHint: "Abonnements actifs · vs il y a 30 jours",
      mrr: "MRR",
      mrrHint: "Revenu mensuel récurrent (recettes) · vs il y a 30 jours",
      points: "{{value}} pts",
      retention: "Rétention",
      retentionSubtitle:
        "Les utilisateurs reviennent-ils organiser un autre événement ?",
      cohortTable: "Tableau de cohortes",
      noRetentionData:
        "Aucune statistique de rétention enregistrée pour l'instant.",
      growth: "Croissance",
      growthSubtitle:
        "Quels marchés progressent, et la langue freine-t-elle certains utilisateurs ?",
      signupsByCountry: "Inscriptions par pays",
      noCountryData: "Aucune statistique par pays enregistrée pour l'instant.",
      unsupportedLanguages: "Langues non prises en charge",
      noLanguageData:
        "Aucune statistique de langue enregistrée pour l'instant.",
      money: "Revenus",
      mrrTrend: "MRR · 90 derniers jours",
      newUsersPerDay: "Nouveaux utilisateurs par jour · 90 derniers jours",
      retentionChart: "Rétention",
      dailyActiveUsers:
        "Utilisateurs actifs par jour · 90 derniers jours",
      noDailyUserData:
        "Aucune donnée quotidienne utilisateur de Firebase Analytics.",
      paywallFunnel: "Entonnoir du paywall · 30 derniers jours",
      noSubscriptionData:
        "Aucune donnée d'abonnement de RevenueCat pour cette période.",
      subscribers: "Abonnés",
      conversionToPaying: "Installation → payant sous 7 jours",
      payingCustomers: "Clients payants",
      churnRate: "Attrition mensuelle",
      churnedSubscriptions: "Abonnements perdus",
      features: "Fonctionnalités",
      featuresSubtitle:
        "Vers quelles fonctionnalités les organisateurs reviennent-ils, et lesquelles les fidélisent ?",
      featureUsage: "Utilisation des fonctionnalités"
    },
    tables: {
      signupMonth: "Mois d'inscription",
      signups: "Inscriptions",
      country: "Pays",
      language: "Langue",
      feature: "Fonctionnalité",
      last30Days: "30 derniers jours",
      change: "Évolution",
      allUsers: "Tous les utilisateurs",
      users30Days: "Utilisateurs (30 jours)",
      allTime: "Depuis le début"
    },
    charts: {
      noFunnelData:
        "Aucune donnée d'entonnoir Firebase Analytics pour cette période.",
      ofPreviousStep: "{{percent}} de l'étape précédente",
      noFeatureData:
        "Aucune donnée d'utilisation Firebase Analytics pour cette période.",
      noSignInData: "Aucune donnée de connexion pour l'instant."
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
