/* Interface texts, English and German. */
export const DICTIONARIES = {
  "en": {
    "acceptAll": "Accept all",
    "rejectAll": "Reject all",
    "settings": "Settings",
    "closeConsent": "Reject and close",
    "revisionMessage": "We have changed our privacy information. Please confirm your choice again.",
    "consentLabel": "Cookie consent",
    "prefsTitle": "Cookie settings",
    "prefsSave": "Save selection",
    "prefsClose": "Close",
    "serviceCounter": "Service|Services",
    "introTitle": "Your choice",
    "introText": "Here you can decide which cookies and similar technologies we may use. All categories except \"Necessary\" are switched off by default and are only activated with your consent. Your consent is voluntary and can be withdrawn at any time with effect for the future via \"Cookie settings\".",
    "necessaryTitle": "Necessary",
    "analyticsTitle": "Statistics",
    "marketingTitle": "Marketing",
    "moreTitle": "Further information",
    "moreText": "You can find further information on how your data is processed in our",
    "linkPrivacy": "Privacy Policy",
    "linkCookies": "Cookie Policy",
    "linkImprint": "Legal notice",
    "tableCaption": "Examples of what is stored (may change on the provider side)",
    "thName": "Name",
    "thProvider": "Provider",
    "thPurpose": "Purpose",
    "thDuration": "Duration",
    "cookieSelf": "Stores your cookie choice (consent ID, time, selected categories, version of the information).",
    "cookieGclAw": "Google Ads: stores information about the ad click (GCLID) for conversion measurement.",
    "cookieGclAu": "Google: stores information about how well ads perform.",
    "storageAttr": "Local storage of your browser: campaign parameters of the ad you clicked, to attribute enquiries.",
    "durationDays": "days",
    "durationGoogle90": "90 days",
    "durationUntilDelete": "until withdrawal or deletion",
    "settingsLinkLabel": "Cookie settings",
    "floatingAria": "Open cookie settings"
  },
  "de": {
    "acceptAll": "Alle akzeptieren",
    "rejectAll": "Alle ablehnen",
    "settings": "Einstellungen",
    "closeConsent": "Ablehnen und schließen",
    "revisionMessage": "Wir haben unsere Datenschutzhinweise geändert. Bitte bestätigen Sie Ihre Auswahl erneut.",
    "consentLabel": "Cookie-Einwilligung",
    "prefsTitle": "Cookie-Einstellungen",
    "prefsSave": "Auswahl speichern",
    "prefsClose": "Schließen",
    "serviceCounter": "Dienst|Dienste",
    "introTitle": "Ihre Auswahl",
    "introText": "Hier können Sie festlegen, welche Cookies und ähnlichen Technologien wir verwenden dürfen. Alle Kategorien außer „Notwendig“ sind standardmäßig ausgeschaltet und werden nur mit Ihrer Einwilligung aktiviert. Ihre Einwilligung ist freiwillig und kann jederzeit mit Wirkung für die Zukunft über „Cookie-Einstellungen“ widerrufen werden.",
    "necessaryTitle": "Notwendig",
    "analyticsTitle": "Statistik",
    "marketingTitle": "Marketing",
    "moreTitle": "Weitere Informationen",
    "moreText": "Weitere Informationen zur Verarbeitung Ihrer Daten finden Sie in unserer",
    "linkPrivacy": "Datenschutzerklärung",
    "linkCookies": "Cookie-Richtlinie",
    "linkImprint": "Impressum",
    "tableCaption": "Beispiele für gesetzte Speicherungen (können sich durch den Anbieter ändern)",
    "thName": "Name",
    "thProvider": "Anbieter",
    "thPurpose": "Zweck",
    "thDuration": "Dauer",
    "cookieSelf": "Speichert Ihre Cookie-Auswahl (Einwilligungs-ID, Zeitpunkt, gewählte Kategorien, Version der Hinweise).",
    "cookieGclAw": "Google Ads: speichert Informationen zum Anzeigenklick (GCLID) zur Conversion-Messung.",
    "cookieGclAu": "Google: speichert Informationen zur Wirkung von Anzeigen.",
    "storageAttr": "Lokaler Speicher Ihres Browsers: Kampagnenparameter der angeklickten Anzeige zur Zuordnung von Anfragen.",
    "durationDays": "Tage",
    "durationGoogle90": "90 Tage",
    "durationUntilDelete": "bis zum Widerruf bzw. Löschen",
    "settingsLinkLabel": "Cookie-Einstellungen",
    "floatingAria": "Cookie-Einstellungen öffnen"
  }
}

const PURPOSE = {
  en: {
    both: 'analyse how our website is used and measure the success of our advertising',
    mkt: 'measure the success of our advertising',
    ana: 'analyse how our website is used',
  },
  de: {
    both: 'die Nutzung unserer Website zu analysieren und den Erfolg unserer Werbemaßnahmen zu messen',
    mkt: 'den Erfolg unserer Werbemaßnahmen zu messen',
    ana: 'die Nutzung unserer Website zu analysieren',
  },
}

/** Builds the texts for the services that are actually switched on. */
export function buildTexts(cfg) {
  const lang = cfg.lang
  const en = lang === 'en'
  const { google: g, attribution: a, analytics: an } = cfg
  const marketing = g.enabled || a.enabled
  const kind = an.enabled && marketing ? 'both' : marketing ? 'mkt' : an.enabled ? 'ana' : null

  const description = en
    ? kind
      ? `We use necessary cookies so that our website works reliably. With your consent, we also use cookies and similar technologies to ${PURPOSE.en[kind]}. Your consent is voluntary; our website remains fully usable without it. You can change your choice at any time.`
      : 'We use necessary cookies so that our website works reliably. You can change your choice at any time.'
    : kind
      ? `Wir verwenden notwendige Cookies, damit unsere Website zuverlässig funktioniert. Mit Ihrer Einwilligung nutzen wir außerdem Cookies und ähnliche Technologien, um ${PURPOSE.de[kind]}. Ihre Einwilligung ist freiwillig; unsere Website bleibt auch ohne sie vollständig nutzbar. Sie können Ihre Auswahl jederzeit ändern.`
      : 'Wir verwenden notwendige Cookies, damit unsere Website zuverlässig funktioniert. Sie können Ihre Auswahl jederzeit ändern.'

  const necessaryText = en
    ? 'These cookies and storage features are required to operate the website, for example to save your cookie choice. They cannot be switched off.'
    : 'Diese Cookies und Speicherfunktionen sind für den Betrieb der Website erforderlich, zum Beispiel um Ihre Cookie-Auswahl zu speichern. Sie können nicht deaktiviert werden.'

  const parts = []
  if (g.enabled) {
    if (en) {
      parts.push(`These technologies allow us to measure the success of our Google Ads advertising (conversion tracking)${g.personalization ? ' and, where applicable, to personalise ads (remarketing)' : ''}.`)
      if (g.phoneEnabled) parts.push('Calls triggered from our website can also be attributed to an ad; for this, the phone number shown on the website is replaced by a Google forwarding number. Without your consent you will see our regular phone number.')
      if (a.enabled) parts.push('Campaign parameters of the ad you clicked (e.g. GCLID) are stored in your browser and, if you submit a form, sent to us together with your enquiry.')
      parts.push('Data may be transferred to Google, including to other countries.')
    } else {
      parts.push(`Diese Technologien ermöglichen es uns, den Erfolg unserer Google-Ads-Werbeanzeigen zu messen (Conversion-Tracking)${g.personalization ? ' und Anzeigen gegebenenfalls zu personalisieren (Remarketing)' : ''}.`)
      if (g.phoneEnabled) parts.push('Außerdem können Anrufe, die über unsere Website ausgelöst werden, einer Anzeige zugeordnet werden; dazu wird auf der Website die angezeigte Telefonnummer durch eine Google-Weiterleitungsnummer ersetzt. Ohne Ihre Einwilligung sehen Sie unsere reguläre Telefonnummer.')
      if (a.enabled) parts.push('Kampagnenparameter der angeklickten Anzeige (z. B. GCLID) werden in Ihrem Browser gespeichert und, wenn Sie ein Formular absenden, zusammen mit Ihrer Anfrage an uns übermittelt.')
      parts.push('Dabei können Daten an Google übermittelt werden, auch in andere Länder.')
    }
  } else if (a.enabled) {
    parts.push(en
      ? 'Campaign parameters of the ad you clicked (e.g. GCLID) are stored in your browser and, if you submit a form, sent to us together with your enquiry so that we can measure the success of our advertising.'
      : 'Kampagnenparameter der angeklickten Anzeige (z. B. GCLID) werden in Ihrem Browser gespeichert und, wenn Sie ein Formular absenden, zusammen mit Ihrer Anfrage an uns übermittelt, damit wir den Erfolg unserer Werbemaßnahmen messen können.')
  } else {
    parts.push(en
      ? 'This category is reserved for technologies that measure the success of our advertising. No services are active here at the moment.'
      : 'Diese Kategorie ist für Technologien reserviert, die der Messung des Erfolgs unserer Werbemaßnahmen dienen. Derzeit sind hier keine Dienste aktiv.')
  }

  const analyticsText = !an.enabled ? '' : en
    ? `With these technologies we analyse how our website is used in order to improve content and features. Service used: ${an.service}.`
    : `Mit diesen Technologien analysieren wir, wie unsere Website genutzt wird, um Inhalte und Funktionen zu verbessern. Verwendeter Dienst: ${an.service}.`

  return {
    ...DICTIONARIES[lang],
    title: en ? 'We respect your privacy' : 'Wir respektieren Ihre Privatsphäre',
    description,
    necessaryText,
    marketingText: parts.join(' '),
    analyticsText,
    ...cfg.textOverrides,
  }
}
