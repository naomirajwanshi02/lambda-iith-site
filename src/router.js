import { useSyncExternalStore } from 'react'

/**
 * Tiny hash router: #/  #/about  #/blog  #/projects  #/projects/<slug>  #/team
 * Hash URLs work on any static host with no server config.
 */
const read = () => {
  const raw = location.hash.replace(/^#/, '') || '/'
  const [path] = raw.split('?')
  const parts = path.split('/').filter(Boolean)
  return { path, page: parts[0] || 'home', param: parts[1] || null }
}
let current = read()
const subs = new Set()
addEventListener('hashchange', () => { current = read(); subs.forEach((f) => f()) })

export function useRoute() {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => current)
}

export const href = (page, param) =>
  page === 'home' ? '#/' : `#/${page}${param ? `/${param}` : ''}`

// smooth-scroll helper shared with Lenis (set in App)
export const scroller = { to: (target) => (typeof target === 'number' ? scrollTo({ top: target }) : target?.scrollIntoView?.()) }
