/* Turns the developer's options into a complete, validated configuration. */

export const ATTRIBUTION_KEYS = ['gclid', 'campaignid', 'adgroupid', 'keywordid']

const LAYOUTS = {
  'bottom-center': ['box wide', 'bottom center'],
  'bottom-left': ['box', 'bottom left'],
  'bottom-right': ['box', 'bottom right'],
  'bottom-bar': ['bar inline', 'bottom'],
  center: ['box', 'middle center'],
}

function warn(message) {
  console.warn(`[Fernlight] ${message}`)
}

/** Invalid settings switch a feature off (fail closed) instead of guessing. */
export function resolveConfig(options = {}) {
  const ads = options.googleAds || {}
  const id = String(ads.id || '').trim().toUpperCase()
  const idValid = /^AW-\d{6,15}$/.test(id)
  if (ads.id && !idValid) warn('googleAds.id must look like AW-123456789. Google Ads stays off.')

  const label = String(ads.phoneLabel || '').trim()
  const number = String(ads.phoneNumber || '').trim()
  const phoneEnabled = idValid && /^[A-Za-z0-9_-]{6,64}$/.test(label) && number !== ''
  if ((label || number) && !phoneEnabled) {
    warn('Call tracking needs googleAds.id, phoneLabel and phoneNumber. It stays off.')
  }

  const fields = {}
  for (const key of ATTRIBUTION_KEYS) {
    const selectors = [].concat(options.attribution?.fields?.[key] || []).filter(Boolean)
    if (selectors.length) fields[key] = selectors
  }
  const attributionEnabled = !!options.attribution && options.attribution.enabled !== false

  const service = String(options.analytics?.service || '').trim()

  let lang = options.language || 'en'
  if (lang === 'auto') {
    const page = document.documentElement.lang || navigator.language || ''
    lang = page.toLowerCase().startsWith('de') ? 'de' : 'en'
  }
  if (lang !== 'de') lang = 'en'

  const [layout, position] = LAYOUTS[options.placement] || LAYOUTS['bottom-center']

  return {
    lang,
    revision: Math.max(1, Math.floor(Number(options.revision) || 1)),
    expireDays: Math.min(395, Math.max(1, Math.floor(Number(options.expireDays) || 182))),
    debug: !!options.debug,
    ui: {
      layout,
      position,
      mobileSheet: options.mobileSheet !== false,
      floatingButton: options.floatingButton === false ? false : options.floatingButton === 'right' ? 'right' : 'left',
    },
    google: {
      enabled: idValid,
      id: idValid ? id : '',
      phoneEnabled,
      phoneConversion: phoneEnabled ? `${id}/${label}` : '',
      phoneNumber: phoneEnabled ? number : '',
      personalization: ads.personalization !== false,
    },
    attribution: { enabled: attributionEnabled, fields },
    analytics: { enabled: service !== '', service },
    links: options.links || {},
    textOverrides: options.texts || {},
  }
}
