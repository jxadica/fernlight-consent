'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { getServerState, getState, init, openSettings, subscribe } from './core.js'

/** Render once near the root of the app. Options are read on first mount only. */
export function CookieConsent({ options }) {
  useEffect(() => {
    init(options)
  }, [])
  return null
}

/** Current consent, re-rendering when it changes. */
export function useConsent() {
  const state = useSyncExternalStore(subscribe, getState, getServerState)
  return { ...state, openSettings }
}

/**
 * Campaign values to send with a form, empty without marketing consent.
 * Use this for React state: React does not fire onChange for hidden inputs,
 * so filling them from outside cannot update a controlled field.
 */
export function useAttribution() {
  return useSyncExternalStore(subscribe, getState, getServerState).attribution
}
