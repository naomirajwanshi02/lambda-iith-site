import { useCallback, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'

const KEY = 'lambda-theme'
const listeners = new Set()
const get = () => document.documentElement.dataset.theme || 'light'
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }

function apply(next) {
  document.documentElement.dataset.theme = next
  try { localStorage.setItem(KEY, next) } catch {}
  listeners.forEach((fn) => fn())
}

/**
 * Theme hook. toggle(event) switches light <-> dark with a circular
 * reveal that grows out of the button you clicked (View Transitions API).
 * Browsers without it just switch, with CSS transitions on colours.
 */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, get, () => 'light')

  const toggle = useCallback((e) => {
    const next = get() === 'dark' ? 'light' : 'dark'
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || reduce) return apply(next)

    const r = e?.currentTarget?.getBoundingClientRect()
    const x = r ? r.left + r.width / 2 : innerWidth - 40
    const y = r ? r.top + r.height / 2 : 40
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))

    const t = document.startViewTransition(() => flushSync(() => apply(next)))
    t.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 750, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
  }, [])

  return { theme, toggle }
}
