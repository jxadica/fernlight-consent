export type AttributionKey = 'gclid' | 'campaignid' | 'adgroupid' | 'keywordid'

export interface ConsentOptions {
  language?: 'en' | 'de' | 'auto'
  revision?: number
  expireDays?: number
  placement?: 'bottom-center' | 'bottom-left' | 'bottom-right' | 'bottom-bar' | 'center'
  mobileSheet?: boolean
  floatingButton?: false | 'left' | 'right'
  googleAds?: { id: string; phoneLabel?: string; phoneNumber?: string; personalization?: boolean }
  /** CSS selectors of the form fields to fill for each campaign parameter. */
  attribution?: { enabled?: boolean; fields?: Partial<Record<AttributionKey, string | string[]>> }
  analytics?: { service: string }
  links?: { privacy?: string; cookies?: string; imprint?: string }
  /** Replace individual interface texts, for example { title: '...' }. */
  texts?: Record<string, string>
  debug?: boolean
}

export interface ConsentState {
  readonly ready: boolean
  readonly consentValid: boolean
  readonly marketing: boolean
  readonly analytics: boolean
  readonly googleLoaded: boolean
  readonly tagConflict: boolean
  /** Campaign values, empty without marketing consent. */
  readonly attribution: Partial<Record<AttributionKey, string>>
}

export function init(options?: ConsentOptions): Promise<void>
export function openSettings(): void
export function getState(): ConsentState
export function getServerState(): ConsentState
export function subscribe(listener: (state: ConsentState) => void): () => void
export function getAttribution(): Partial<Record<AttributionKey, string>>
export function fillFields(): void
