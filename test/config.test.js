// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { resolveConfig } from '../src/config.js'
import { buildTexts } from '../src/texts.js'

describe('resolveConfig', () => {
  it('keeps every service off by default, in English', () => {
    const cfg = resolveConfig()
    expect(cfg.lang).toBe('en')
    expect(cfg.google.enabled).toBe(false)
    expect(cfg.attribution.enabled).toBe(false)
    expect(cfg.analytics.enabled).toBe(false)
  })

  it('switches Google Ads off for a malformed ID', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(resolveConfig({ googleAds: { id: 'UA-1' } }).google.enabled).toBe(false)
    vi.restoreAllMocks()
  })

  it('needs label and number for call tracking', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const cfg = resolveConfig({ googleAds: { id: 'AW-000000000', phoneLabel: 'demoLabel123' } })
    expect(cfg.google).toMatchObject({ enabled: true, phoneEnabled: false })
    vi.restoreAllMocks()
  })

  it('limits the consent lifetime', () => {
    expect(resolveConfig({ expireDays: 9999 }).expireDays).toBe(395)
  })
})

describe('buildTexts', () => {
  it('only describes services that are switched on', () => {
    expect(buildTexts(resolveConfig()).marketingText).toContain('No services are active')
    expect(buildTexts(resolveConfig({ googleAds: { id: 'AW-000000000' } })).marketingText).toContain('Google Ads')
  })

  it('has the same keys in English and German', () => {
    const en = buildTexts(resolveConfig())
    const de = buildTexts(resolveConfig({ language: 'de' }))
    expect(Object.keys(de).sort()).toEqual(Object.keys(en).sort())
    expect(de.acceptAll).toBe('Alle akzeptieren')
  })
})
