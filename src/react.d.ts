import type { ConsentOptions, ConsentState } from './index.js'

export function CookieConsent(props: { options?: ConsentOptions }): null
export function useConsent(): ConsentState & { openSettings: () => void }
export function useAttribution(): ConsentState['attribution']
