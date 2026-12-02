import { useSyncExternalStore } from 'react'

function assinar(aoMudar) {
  window.addEventListener('hashchange', aoMudar)
  return () => window.removeEventListener('hashchange', aoMudar)
}

function lerRota() {
  return window.location.hash.slice(1) || '/'
}

export function useRota() {
  return useSyncExternalStore(assinar, lerRota)
}
