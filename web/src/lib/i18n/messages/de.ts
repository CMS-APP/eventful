import type { Messages } from "./en";

export const de: Messages = {
  account: {
    title: "Konto",
    subtitle: "Verwalte deine Einstellungen und Präferenzen",
    profileTitle: "Profilinformationen",
    email: "E-Mail",
    name: "Name",
    username: "Benutzername",
    notSet: "Nicht festgelegt",
    dangerZone: "Gefahrenbereich",
    deleteAccount: "Konto löschen",
    deleteDescription:
      "Diese Aktion kann nicht rückgängig gemacht werden. Gib dein Passwort ein, um zu bestätigen, dass du dein Konto und alle zugehörigen Daten dauerhaft löschen möchtest.",
    passwordRequired:
      "Bitte gib dein Passwort ein, um das Löschen des Kontos zu bestätigen.",
    incorrectPassword: "Falsches Passwort. Bitte versuche es erneut.",
    passwordLabel: "Passwort",
    passwordPlaceholder: "Gib dein Passwort ein",
    cancel: "Abbrechen"
  },
  common: {
    loading: "Wird geladen...",
    backToLogin: "Zurück zur Anmeldung",
    getTheApp: "Hol dir die App",
    showPassword: "Passwort anzeigen",
    hidePassword: "Passwort verbergen",
    home: "Startseite",
    installTitle: "Hol dir die Eventful-App",
    installSubtitle:
      "Plane Events, lade Freunde ein und teile Fotos – alles in einer App."
  },
  forgotPassword: {
    recaptchaRequired: "Bitte schließe die reCAPTCHA-Prüfung ab",
    emailRequired: "Bitte gib deine E-Mail-Adresse ein",
    success:
      "Falls deine E-Mail-Adresse registriert ist, erhältst du einen Link zum Zurücksetzen.",
    tooManyRequests: "Zu viele Anfragen. Bitte versuche es später erneut.",
    genericError:
      "Ein Fehler ist aufgetreten. Bitte versuche es später erneut.",
    eyebrow: "Konto wiederherstellen",
    titleLine1: "Gleich zurück",
    titleLine2: "auf der Party.",
    description: "Deine Events, Gäste und Galerien sind alle noch da.",
    formTitle: "Passwort vergessen",
    formSubtitle:
      "Gib deine E-Mail-Adresse ein und wir schicken dir einen Link zum Zurücksetzen deines Passworts.",
    emailLabel: "E-Mail",
    emailPlaceholder: "E-Mail",
    submit: "Link senden",
    remembered: "Doch wieder eingefallen?"
  },
  gallery: {
    invalidLink: "Ungültiger Galerie-Link",
    loadFailed: "Die Fotos der Galerie konnten nicht geladen werden",
    linkCopied: "Galerie-Link kopiert",
    copyFailed: "Galerie-Link konnte nicht kopiert werden",
    loading: "Galerie wird geladen...",
    returnHome: "Zur Startseite",
    creatingZip: "ZIP-Datei wird erstellt... {{progress}} %",
    badge: "Fotobox-Galerie",
    titleFallback: "Event-Galerie",
    hostedBy: "VERANSTALTET VON {{host}}",
    photoCount_one: "{{count}} FOTO",
    photoCount_other: "{{count}} FOTOS",
    downloadAll: "Alle herunterladen",
    share: "Galerie teilen",
    emptyTitle: "Noch keine Fotos in dieser Galerie",
    emptySubtitle: "Fotos erscheinen hier, sobald sie hochgeladen wurden",
    downloadFailed:
      "Das Foto konnte nicht heruntergeladen werden. Bitte versuche es erneut.",
    photoAlt: "Galeriefoto {{number}}",
    downloadPhoto: "Foto herunterladen",
    metaTitle: "{{eventTitle}} - Fotogalerie",
    metaTitleFallback: "Event-Fotogalerie",
    metaDescription:
      "Sieh dir die Fotos vom Event von {{hostName}} an, geteilt über Eventful.",
    metaDescriptionFallback: "Sieh dir Event-Fotos an, geteilt über Eventful."
  },
  header: {
    account: "Konto",
    stats: "Statistiken",
    menu: "Menü",
    logOut: "Abmelden",
    logOutConfirm: "Möchtest du dich wirklich abmelden?"
  },
  notFound: {
    eyebrow: "Fehler 404",
    title: "Seite nicht gefunden",
    message: "Die gesuchte Seite existiert nicht oder wurde verschoben.",
    returnHome: "Zur Startseite",
    goBack: "Zurück"
  },
  resetPassword: {
    checking: "Dein Link wird überprüft...",
    invalidLink: "Dieser Link zum Zurücksetzen ist ungültig.",
    expiredLink:
      "Dieser Link zum Zurücksetzen ist abgelaufen oder wurde bereits verwendet.",
    eyebrow: "Kontosicherheit",
    expiredTitleLine1: "Link abgelaufen,",
    expiredTitleLine2: "versuchen wir es nochmal.",
    expiredDescription:
      "Zu deiner Sicherheit funktionieren Links zum Zurücksetzen nur einmal und laufen nach einer Weile ab.",
    expiredHeading: "Link abgelaufen",
    requestNewLink: "Neuen Link anfordern",
    titleLine1: "Neustart,",
    titleLine2: "gleiche tolle Party.",
    description:
      "Wähle ein neues Passwort, um auf all deinen Geräten wieder Zugriff auf dein Konto zu haben.",
    updatedTitle: "Passwort aktualisiert",
    updatedMessage: "Du kannst dich jetzt mit deinem neuen Passwort anmelden.",
    formTitle: "Passwort zurücksetzen",
    formSubtitle: "Wähle ein neues Passwort für dein Konto",
    newPasswordLabel: "Neues Passwort",
    newPasswordPlaceholder: "Neues Passwort",
    confirmLabel: "Passwort bestätigen",
    confirmPlaceholder: "Neues Passwort bestätigen",
    mismatch: "Die Passwörter stimmen nicht überein.",
    genericError:
      "Dein Passwort konnte nicht zurückgesetzt werden. Bitte fordere einen neuen Link an.",
    submit: "Neues Passwort festlegen"
  },
  rsvp: {
    meta: {
      title: "{{eventName}} – du bist eingeladen!",
      eventFallback: "Ein Event",
      descriptionWithHost:
        "{{hostName}} hat dich auf Eventful zu einem Event eingeladen. Tippe, um zu antworten.",
      description:
        "Du wurdest auf Eventful zu einem Event eingeladen. Tippe, um zu antworten."
    },
    invite: {
      eyebrow: "Du bist eingeladen",
      hostedBy: "Veranstaltet von",
      eventFallback: "Event",
      dateLabel: "Datum",
      locationLabel: "Ort",
      noAddress: "Noch keine Adresse",
      sentBy: "Diese Einladung hat dir {{hostName}} über Eventful geschickt",
      hostFallback: "Der Gastgeber"
    },
    guests: {
      label: "Gästeliste",
      going: "Dabei",
      maybe: "Vielleicht",
      declined: "Abgesagt",
      hide: "Ausblenden",
      seeWhosGoing: "Sieh, wer kommt",
      noReplies: "Noch keine Antworten"
    },
    form: {
      question: "Bist du dabei?",
      subtitle: "{{hostName}} sieht deine Antwort sofort",
      accept: "Zusagen",
      maybe: "Vielleicht",
      decline: "Absagen",
      nameLabel: "Name",
      namePlaceholder: "Name",
      emailLabel: "E-Mail",
      emailPlaceholder: "E-Mail",
      optional: "optional",
      nameRequired: "Bitte gib deinen Namen ein.",
      emailInvalid: "Bitte gib eine gültige E-Mail-Adresse ein.",
      responseRequired: "Bitte wähle eine Antwort.",
      recaptchaFailed: "reCAPTCHA fehlgeschlagen. Bitte versuche es erneut.",
      genericError:
        "Beim Senden deiner Antwort ist etwas schiefgelaufen. Bitte versuche es erneut.",
      cooldown:
        "Du hast gerade geantwortet. Du kannst deine Antwort in {{minutes}} Min. wieder ändern.",
      recorded: "Danke! Deine Antwort wurde gesendet.",
      updated: "Deine Antwort wurde aktualisiert.",
      sending: "Wird gesendet",
      reply: "Antworten",
      footnote: "Du kannst deine Antwort bis zum Beginn des Events ändern"
    }
  },
  signIn: {
    invalidCredentials: "E-Mail-Adresse oder Passwort ist falsch",
    googleFailed: "Anmeldung mit Google nicht möglich",
    appleFailed: "Anmeldung mit Apple nicht möglich",
    eyebrow: "Der ultimative Event-Planer",
    titleLine1: "Einfach planen,",
    titleLine2: "mit Freude verbinden.",
    description:
      "Eventful lebt in der App – erlebe alles, von Einladungen bis zur Fotobox, auf deinem Handy.",
    formTitle: "Willkommen zurück",
    formSubtitle: "Melde dich an, um auf dein Konto zuzugreifen",
    emailLabel: "E-Mail",
    emailPlaceholder: "E-Mail",
    passwordLabel: "Passwort",
    passwordPlaceholder: "Passwort",
    forgotPassword: "Passwort vergessen?",
    submit: "Anmelden",
    orContinueWith: "Oder weiter mit"
  },
  stats: {
    common: {
      backToAdmin: "Zurück zum Admin-Bereich",
      adminRequiredTitle: "Admin-Zugriff erforderlich",
      adminRequiredMessage:
        "Diese Seite ist nur für Admins. Wende dich an einen Admin, wenn du glaubst, dass du Zugriff haben solltest.",
      unknown: "Unbekannt"
    },
    unauthorized: {
      eyebrow: "Eingeschränkt",
      title: "Zugriff verweigert",
      message: "Du hast keine Berechtigung für diese Seite.",
      back: "Zurück zum Konto"
    },
    overview: {
      title: "App-Statistiken",
      subtitle: "Umsatz, Nutzung und Funnels",
      appFeedback: "App-Feedback",
      viewAll: "Alle anzeigen",
      totalUsers: "Nutzer gesamt",
      onlineNow: "{{number}} online in den letzten 30 Min.",
      revenue: "Umsatz",
      goals: "Ziele",
      mrr: "MRR (Erlöse)",
      activeSubscriptions_one: "{{number}} aktives Abo",
      activeSubscriptions_other: "{{number}} aktive Abos",
      noSubscriptionData:
        "Noch keine Abo-Daten von RevenueCat für diesen Zeitraum.",
      subscribers: "Abonnenten",
      proceedsPerDay: "Erlöse pro Tag",
      growth: "Wachstum",
      updatesDaily: "Tägliches Update um 12:00 UTC",
      dataLastUpdated: "Daten zuletzt aktualisiert am {{date}}",
      usersGained: "Gewonnene Nutzer",
      timeFrame: "Zeitraum",
      interval: "Intervall",
      notEnoughGain:
        "Noch nicht genug Verlauf, um das Wachstum für diesen Zeitraum zu zeigen.",
      newUsersPerDay: "Neue Nutzer pro Tag",
      newUsersEmpty:
        "Noch kein Verlauf neuer Nutzer – das tägliche Tracking hat heute begonnen. Schau morgen wieder vorbei.",
      newUsersRolling: "Neue Nutzer pro Monat (gleitend)",
      rollingEmpty:
        "Für einen gleitenden Monatstrend braucht es 30 Tage Verlauf. Schau in einem Monat wieder vorbei.",
      dau: "Täglich aktive Nutzer",
      mau: "Monatlich aktive Nutzer",
      activityEmpty:
        "Noch kein Aktivitätsverlauf – das tägliche Tracking hat heute begonnen. Schau morgen wieder vorbei.",
      acquisitionFunnel: "Akquise-Funnel",
      acquisitionSteps: "Downloads → Registrierung → Onboarding",
      paywallFunnel: "Paywall-Conversion-Funnel",
      paywallSteps: "Angesehen → Gekauft",
      featureUsage: "Funktionsnutzung",
      featureUsageSubtitle:
        "Meistgenutzte Aktionen nach Bereich · letzte 30 Tage",
      topFeatures: "Top-Funktionen"
    },
    ranges: {
      lastMonth: "Letzter Monat",
      last3Months: "Letzte 3 Monate",
      last6Months: "Letzte 6 Monate",
      last12Months: "Letzte 12 Monate",
      allTime: "Gesamter Zeitraum"
    },
    intervals: {
      day: "Täglich",
      week: "Wöchentlich",
      month: "Monatlich",
      quarter: "Quartalsweise"
    },
    charts: {
      noFunnelData:
        "Noch keine Funnel-Daten von Firebase Analytics für diesen Zeitraum.",
      ofPreviousStep: "{{percent}} des vorherigen Schritts",
      noFeatureData:
        "Noch keine Nutzungsdaten von Firebase Analytics für diesen Zeitraum.",
      featureTooltip: "{{uses}} Nutzungen · {{users}} Nutzer",
      projectedTooltip: "Prognose: ~{{value}}",
      projectedSummary: "~{{value}} prognostiziert",
      noSignInData: "Noch keine Anmeldedaten.",
      loadingMap: "Karte wird geladen...",
      mapUsers_one: "{{number}} Nutzer",
      mapUsers_other: "{{number}} Nutzer",
      noUsers: "Keine Nutzer"
    },
    deviceTypes: {
      phone: "Smartphone",
      tablet: "Tablet",
      desktop: "Desktop",
      tv: "TV",
      unknown: "Unbekannt"
    },
    authProviders: {
      email: "E-Mail",
      apple: "Apple",
      google: "Google"
    },
    goals: {
      title: "Umsatzziele",
      subtitle:
        "Lineare Prognosen bis {{target}}/Monat MRR (Erlöse), basierend auf dem Trend des jeweiligen Zeitraums unten.",
      crunching: "Zahlen werden berechnet...",
      currentMrr: "Aktueller MRR",
      target: "Ziel",
      remaining: "Verbleibend",
      notEnoughHistory:
        "Noch nicht genug RevenueCat-Verlauf für eine Prognose.",
      horizon: "Zeitraum",
      growthPerMonth: "Wachstum / Monat",
      timeRemaining: "Verbleibende Zeit",
      projectedDate: "Prognostiziertes Datum",
      notOnTrack: "Nicht auf Kurs",
      targetReached: "Ziel erreicht",
      months: "{{value}} Monate",
      notEnoughData: "Nicht genug Daten für diesen Zeitraum"
    },
    horizons: {
      allTime: "Gesamter Zeitraum",
      months12: "12 Monate",
      months6: "6 Monate",
      months3: "3 Monate",
      month1: "1 Monat"
    },
    users: {
      title: "Nutzerstatistiken",
      subtitle_one:
        "Aufschlüsselung nach Plattform, Version, Region und Gerät ({{number}} aktiver Nutzer in den letzten 90 Tagen)",
      subtitle_other:
        "Aufschlüsselung nach Plattform, Version, Region und Gerät ({{number}} aktive Nutzer in den letzten 90 Tagen)",
      loading: "Nutzerstatistiken werden geladen...",
      platform: "Plattform",
      deviceType: "Gerätetyp",
      appVersion: "App-Version",
      signInMethod: "Anmeldemethode",
      byCountry: "Nutzer nach Land",
      totalAsOf: "{{total}} Nutzer insgesamt, Stand {{date}}"
    },
    feedback: {
      loading: "Feedback wird geladen...",
      title: "App-Feedback",
      subtitle: "Alle Rückmeldungen von Nutzern",
      empty: "Noch kein Feedback.",
      deleteConfirm:
        "Dieses Feedback löschen? Das kann nicht rückgängig gemacht werden.",
      deleteFailed:
        "Feedback konnte nicht gelöscht werden. Bitte versuche es erneut.",
      deleteTitle: "Feedback löschen",
      anonymous: "Anonym",
      typeNewFeature: "Neue Funktion",
      typeBugReport: "Fehlermeldung"
    }
  },
  validation: {
    passwordRules:
      "Das Passwort muss mindestens 8 Zeichen lang sein und eine Zahl, einen Buchstaben und ein Sonderzeichen enthalten."
  },
  verifyEmail: {
    verifyingTitle: "Wird überprüft...",
    verifyingMessage: "Einen Moment, wir bestätigen deine E-Mail-Adresse.",
    successTitle: "E-Mail bestätigt!",
    successMessage:
      "Deine E-Mail-Adresse wurde erfolgreich bestätigt. Du kannst jetzt zur App zurückkehren und loslegen.",
    failedTitle: "Bestätigung fehlgeschlagen",
    invalidLink: "Dieser Bestätigungslink ist ungültig.",
    expiredLink:
      "Dieser Bestätigungslink ist abgelaufen oder wurde bereits verwendet."
  }
};
