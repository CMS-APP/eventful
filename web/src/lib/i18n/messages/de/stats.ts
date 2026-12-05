export const stats = {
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
    notEnoughHistory: "Noch nicht genug RevenueCat-Verlauf für eine Prognose.",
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
};
