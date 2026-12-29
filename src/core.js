/*!
 * Fernlight Consent
 * Copyright (c) Fernlight Consent contributors. Licensed GPL-2.0-or-later.
 *
 * Cookie consent with consent-gated Google Ads and campaign attribution.
 * Built on CookieConsent by Orest Bida (MIT).
 *
 *  - Google Consent Mode v2 (Basic): everything is denied by default and the
 *    Google tag is not added to the page until marketing consent exists.
 *  - Campaign parameters are stored, and written into forms, only after consent.
 *  - Withdrawal denies, clears marketing data and reloads once.
 *
 * Importing this module touches nothing, so it is safe in server rendering.
 */
import * as CC from 'vanilla-cookieconsent'
import { ATTRIBUTION_KEYS, resolveConfig } from './config.js'
import { buildTexts } from './texts.js'

const VALUE_RE = /^[A-Za-z0-9_.-]{1,255}$/
const STORAGE_PREFIX = 'fernlight_'
const DENIED_ALL = {
  ad_storage: 'denied',
  analytics_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
}
const NOT_READY = Object.freeze({
  ready: false,
  consentValid: false,
  marketing: false,
  analytics: false,
  googleLoaded: false,
  tagConflict: false,
  attribution: Object.freeze({}),
})

let cfg = null
let text = null
let landing = {} // campaign parameters seen on arrival, kept in memory only until consent
let observer = null
let pendingOpen = false
let reloading = false
let snapshot = NOT_READY
const state = { ready: false, googleLoaded: false, tagConflict: false, attributionActive: false, analyticsActive: false }
const listeners = new Set()

function log(...args) {
  if (cfg?.debug) console.info('[Fernlight]', ...args)
}

/* ---------------------------------------------------------------- state */

function accepted(category) {
  try {
    return !!CC.validConsent() && !!CC.acceptedCategory(category)
  } catch {
    return false
  }
}

function publish() {
  const next = {
    ready: state.ready,
    consentValid: state.ready && !!CC.validConsent(),
    marketing: accepted('marketing'),
    analytics: !!cfg?.analytics.enabled && accepted('analytics'),
    googleLoaded: state.googleLoaded,
    tagConflict: state.tagConflict,
    attribution: Object.freeze(getAttribution()),
  }
  if (JSON.stringify(next) === JSON.stringify(snapshot)) return
  snapshot = Object.freeze(next)
  listeners.forEach((listener) => listener(snapshot))
}

/** The same object is returned until something changes. */
export function getState() {
  return snapshot
}

export function getServerState() {
  return NOT_READY
}

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/* ---------------------------------------------------------------- cleanup */

function eraseCookiesMatching(pattern) {
  if (!document.cookie) return
  const parts = location.hostname.split('.')
  const domains = ['']
  for (let i = 0; i < parts.length - 1; i++) {
    const domain = parts.slice(i).join('.')
    domains.push(domain, `.${domain}`)
  }
  for (const pair of document.cookie.split(';')) {
    const name = pair.split('=')[0].trim()
    if (!name || !pattern.test(name)) continue
    for (const domain of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; path=/${domain ? `; domain=${domain}` : ''}; SameSite=Lax`
    }
  }
}

function getStore() {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

function purgeMarketingData() {
  if (cfg.google.enabled) eraseCookiesMatching(/^(_gcl_|_gac_)/)
  if (cfg.attribution.enabled) {
    for (const key of ATTRIBUTION_KEYS) {
      try {
        getStore()?.removeItem(STORAGE_PREFIX + key)
      } catch {
        /* storage blocked */
      }
    }
  }
}

function purgeAnalyticsData() {
  if (cfg.analytics.enabled) eraseCookiesMatching(/^(_ga|_gid|_gat)/)
}

/* ---------------------------------------------------------------- Google */

function ensureGtag() {
  window.dataLayer = window.dataLayer || []
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments)
    }
  }
  if (!window.__fernlightDefaultSet) {
    window.gtag('consent', 'default', DENIED_ALL)
    window.__fernlightDefaultSet = true
  }
}

function consentValues() {
  const marketing = accepted('marketing')
  return {
    ad_storage: marketing ? 'granted' : 'denied',
    ad_user_data: marketing ? 'granted' : 'denied',
    ad_personalization: marketing && cfg.google.personalization ? 'granted' : 'denied',
    analytics_storage: cfg.analytics.enabled && accepted('analytics') ? 'granted' : 'denied',
  }
}

/** A Google tag added by other code would already be tracking without consent. */
function foreignTagPresent() {
  const scripts = document.querySelectorAll('script[src*="googletagmanager.com/gtag/js"]')
  if ([...scripts].some((script) => !script.hasAttribute('data-fernlight'))) return true
  return !!window.google_tag_manager?.[cfg.google.id]
}

function loadGoogle() {
  const g = cfg.google
  if (!g.enabled || state.googleLoaded) return
  if (foreignTagPresent()) {
    state.tagConflict = true
    console.warn('[Fernlight] Another Google tag is on the page, so a second one was not loaded. Remove it, or it runs without consent.')
    return
  }
  state.googleLoaded = true

  ensureGtag()
  window.gtag('consent', 'update', consentValues())

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(g.id)}`
  script.setAttribute('data-fernlight', 'gtag')
  document.head.appendChild(script)

  window.gtag('js', new Date())
  if (g.personalization) window.gtag('config', g.id)
  else window.gtag('config', g.id, { allow_ad_personalization_signals: false })
  if (g.phoneEnabled) {
    window.gtag('config', g.phoneConversion, { phone_conversion_number: g.phoneNumber })
  }
  log('Google tag loaded')
}

/* ---------------------------------------------------------------- attribution */

function readLandingParameters() {
  const query = new URLSearchParams(location.search)
  for (const key of ATTRIBUTION_KEYS) {
    const value = query.get(key)
    if (value && VALUE_RE.test(value)) landing[key] = value
  }
}

/** Stored campaign values. Empty without marketing consent. */
export function getAttribution() {
  const values = {}
  if (!state.attributionActive) return values
  for (const key of ATTRIBUTION_KEYS) {
    let value = ''
    try {
      value = getStore()?.getItem(STORAGE_PREFIX + key) || ''
    } catch {
      /* storage blocked */
    }
    if (VALUE_RE.test(value)) values[key] = value
  }
  return values
}

/**
 * React and similar libraries track an input's value themselves. Using the
 * native setter and then firing an input event lets them see the change.
 */
function setFieldValue(field, value) {
  if (field.value === value) return
  const prototype = Object.getPrototypeOf(field)
  const setter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set
  if (setter) setter.call(field, value)
  else field.value = value
  field.dispatchEvent(new Event('input', { bubbles: true }))
  field.dispatchEvent(new Event('change', { bubbles: true }))
}

export function fillFields() {
  const values = getAttribution()
  for (const [key, selectors] of Object.entries(cfg?.attribution.fields || {})) {
    if (!values[key]) continue
    for (const selector of selectors) {
      try {
        document.querySelectorAll(selector).forEach((field) => setFieldValue(field, values[key]))
      } catch {
        log('invalid selector', selector)
      }
    }
  }
}

function activateAttribution() {
  if (!cfg.attribution.enabled || state.attributionActive) return
  state.attributionActive = true
  for (const [key, value] of Object.entries(landing)) {
    try {
      getStore()?.setItem(STORAGE_PREFIX + key, value)
    } catch {
      /* storage full or blocked */
    }
  }
  fillFields()
  // Forms in single-page apps appear after page load.
  let queued = false
  observer = new MutationObserver(() => {
    if (queued) return
    queued = true
    setTimeout(() => {
      queued = false
      fillFields()
    }, 50)
  })
  observer.observe(document.body, { childList: true, subtree: true })
}

/* ---------------------------------------------------------------- consent flow */

function apply() {
  const marketing = accepted('marketing')
  const analytics = cfg.analytics.enabled && accepted('analytics')

  if (marketing) {
    loadGoogle()
    activateAttribution()
  } else if (!state.googleLoaded && !state.attributionActive) {
    purgeMarketingData()
  }
  if (analytics) state.analyticsActive = true
  else if (!state.analyticsActive) purgeAnalyticsData()
  publish()
}

function onChange({ changedCategories = [] } = {}) {
  let reload = false
  if (changedCategories.includes('marketing') && !accepted('marketing')) {
    if (state.googleLoaded) window.gtag('consent', 'update', DENIED_ALL)
    reload = state.googleLoaded || state.attributionActive
    observer?.disconnect()
    state.attributionActive = false
    purgeMarketingData()
  }
  if (changedCategories.includes('analytics') && !accepted('analytics')) {
    reload = reload || state.analyticsActive
    purgeAnalyticsData()
  }
  apply()
  if (reload && !reloading) {
    reloading = true // one reload resets anything already initialised
    setTimeout(() => location.reload(), 200)
  }
}

/* ---------------------------------------------------------------- interface */

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
}

function safeUrl(url) {
  const value = String(url || '').trim()
  return /^https?:\/\//i.test(value) || /^\/(?!\/)/.test(value) ? value : ''
}

function link(url, label) {
  const href = safeUrl(url)
  return href ? `<a href="${escapeHtml(href)}">${escapeHtml(label)}</a>` : ''
}

function sections() {
  const domain = location.hostname
  const headers = { name: text.thName, domain: text.thProvider, desc: text.thPurpose, exp: text.thDuration }
  const table = (body) => ({ caption: text.tableCaption, headers, body })
  const list = [
    { title: text.introTitle, description: escapeHtml(text.introText) },
    {
      title: text.necessaryTitle,
      description: escapeHtml(text.necessaryText),
      linkedCategory: 'necessary',
      cookieTable: table([{ name: 'cc_cookie', domain, desc: text.cookieSelf, exp: `${cfg.expireDays} ${text.durationDays}` }]),
    },
  ]
  if (cfg.analytics.enabled) {
    list.push({ title: text.analyticsTitle, description: escapeHtml(text.analyticsText), linkedCategory: 'analytics' })
  }
  const rows = []
  if (cfg.google.enabled) {
    rows.push({ name: '_gcl_aw', domain, desc: text.cookieGclAw, exp: text.durationGoogle90 })
    rows.push({ name: '_gcl_au', domain, desc: text.cookieGclAu, exp: text.durationGoogle90 })
  }
  if (cfg.attribution.enabled) {
    rows.push({ name: ATTRIBUTION_KEYS.map((k) => STORAGE_PREFIX + k).join(', '), domain, desc: text.storageAttr, exp: text.durationUntilDelete })
  }
  list.push({
    title: text.marketingTitle,
    description: escapeHtml(text.marketingText),
    linkedCategory: 'marketing',
    ...(rows.length && { cookieTable: table(rows) }),
  })
  const privacy = link(cfg.links.privacy, text.linkPrivacy)
  if (privacy) list.push({ title: text.moreTitle, description: `${escapeHtml(text.moreText)} ${privacy}.` })
  return list
}

function libraryConfig() {
  const footer = [
    link(cfg.links.privacy, text.linkPrivacy),
    link(cfg.links.cookies, text.linkCookies),
    link(cfg.links.imprint, text.linkImprint),
  ].join('')

  return {
    revision: cfg.revision,
    mode: 'opt-in',
    autoShow: true,
    disablePageInteraction: false,
    hideFromBots: true,
    autoClearCookies: true,
    cookie: { name: 'cc_cookie', expiresAfterDays: cfg.expireDays, sameSite: 'Lax', secure: location.protocol === 'https:' },
    guiOptions: {
      consentModal: { layout: cfg.ui.layout, position: cfg.ui.position, equalWeightButtons: true, flipButtons: false },
      preferencesModal: { layout: 'box', equalWeightButtons: true, flipButtons: false },
    },
    categories: {
      necessary: { enabled: true, readOnly: true },
      marketing: { enabled: false, ...(cfg.google.enabled && { autoClear: { cookies: [{ name: /^_gcl_/ }, { name: /^_gac_/ }] } }) },
      ...(cfg.analytics.enabled && {
        analytics: { enabled: false, autoClear: { cookies: [{ name: /^_ga/ }, { name: /^_gid/ }, { name: /^_gat/ }] } },
      }),
    },
    language: {
      default: cfg.lang,
      translations: {
        [cfg.lang]: {
          consentModal: {
            label: text.consentLabel,
            title: escapeHtml(text.title),
            description: `${escapeHtml(text.description)} {{revisionMessage}}`,
            acceptAllBtn: text.acceptAll,
            acceptNecessaryBtn: text.rejectAll,
            showPreferencesBtn: text.settings,
            revisionMessage: text.revisionMessage,
            ...(footer && { footer }),
            ...(cfg.ui.layout.startsWith('box') && { closeIconLabel: text.closeConsent }),
          },
          preferencesModal: {
            title: text.prefsTitle,
            acceptAllBtn: text.acceptAll,
            acceptNecessaryBtn: text.rejectAll,
            savePreferencesBtn: text.prefsSave,
            closeIconLabel: text.prefsClose,
            serviceCounterLabel: text.serviceCounter,
            sections: sections(),
          },
        },
      },
    },
    onFirstConsent: apply,
    onConsent: apply,
    onChange,
  }
}

function addFloatingButton() {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = `fernlight-floating fernlight-floating--${cfg.ui.floatingButton}`
  button.setAttribute('data-fernlight-open', '')
  button.setAttribute('aria-haspopup', 'dialog')
  button.setAttribute('aria-label', text.floatingAria)
  button.title = text.settingsLinkLabel
  button.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5z"/><path d="M8.5 8.5v.01M16 15.5v.01M12 12v.01M11 17v.01M7 14v.01"/></svg>'
  const label = document.createElement('span')
  label.className = 'fernlight-floating__label'
  label.textContent = text.settingsLinkLabel
  button.appendChild(label)
  document.body.appendChild(button)
}

export function openSettings() {
  if (!state.ready) {
    pendingOpen = true
    return
  }
  CC.showPreferences()
}

function onClick(event) {
  if (!event.target.closest?.('[data-fernlight-open], a[href="#cookie-settings"]')) return
  event.preventDefault()
  openSettings()
}

let started = null

/**
 * Starts the consent manager. Call once, in the browser. Later calls return the
 * same promise and ignore new options.
 */
export function init(options) {
  if (typeof window === 'undefined') return Promise.resolve()
  if (started) return started

  cfg = resolveConfig(options)
  text = buildTexts(cfg)
  if (cfg.attribution.enabled) readLandingParameters()
  if (cfg.google.enabled) ensureGtag()
  if (cfg.ui.mobileSheet) document.documentElement.classList.add('fernlight-mobile-sheet')
  document.addEventListener('click', onClick)
  if (cfg.ui.floatingButton) addFloatingButton()

  started = Promise.resolve(CC.run(libraryConfig())).then(() => {
    state.ready = true
    if (!CC.validConsent()) {
      purgeMarketingData()
      purgeAnalyticsData()
    }
    publish()
    if (pendingOpen || location.hash === '#cookie-settings') {
      pendingOpen = false
      openSettings()
    }
  })
  return started
}
