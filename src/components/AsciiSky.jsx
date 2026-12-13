import { useEffect, useRef } from 'react'
import { RAMP, rgbOf } from '../ascii.js'

/**
 * The ASCII that runs through every page: one fixed layer behind the content.
 *
 * A slow drift of square dots (one per ramp level, never a symbol), sparse so text stays readable. It wakes up
 * round the pointer, a click sends a ring through it, and it scrolls at a
 * slower rate than the page. Colour comes from the accent token; it pauses on
 * a hidden tab, and reduced motion gets one still field.
 */
// square dots on a fine grid, like the hero's; UNIT keeps the motion the same scale
const CELL = 8, UNIT = 14, K = CELL / UNIT

const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s) }
const smooth = (t) => t * t * (3 - 2 * t)
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = smooth(x - xi), yf = smooth(y - yi)
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1)
  return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf
}
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v)

export default function AsciiSky() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0, h = 0, raf = 0, last = 0, alive = true
    let ink = [120, 60, 200], pointer = null, ripples = []
    let scrollY = window.scrollY || 0
    const t0 = performance.now()

    const readColours = () => {
      const v = getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim()
      if (v) ink = rgbOf(v)
    }

    const size = () => {
      w = innerWidth; h = innerHeight
      const dpr = Math.min(devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (t) => {
      ctx.clearRect(0, 0, w, h)
      const cols = Math.ceil(w / CELL), rows = Math.ceil(h / CELL)
      const drift = scrollY / CELL * 0.35
      const off = (drift % 1) * CELL
      let style = -1
      for (let y = -1; y <= rows; y++) {
        const wy = y + Math.floor(drift)
        for (let x = 0; x < cols; x++) {
          const n = noise(x * 0.09 * K + t * 0.05, wy * 0.09 * K - t * 0.03)
          let v = clamp((n - 0.52) * 1.6) * 0.5
          const px = x * CELL + CELL / 2, py = y * CELL + CELL / 2 - off
          if (pointer) {
            const d = Math.hypot(px - pointer.x, py - pointer.y) / UNIT
            v += Math.exp(-(d * d) / 28) * 0.75
          }
          for (const r of ripples) {
            const d = Math.hypot(px - r.x, py - r.y) / UNIT
            const age = t - r.t
            if (r.big) {
              // a contribution wave: one small, thin ring
              const ring = age * 34, fade = clamp(1 - age / 2)
              v += Math.exp(-((d - ring) ** 2) / 2.5) * 0.85 * fade
            } else {
              const ring = age * 26
              v += Math.exp(-((d - ring) ** 2) / 3) * clamp(1 - age / 1.6) * 0.8
            }
          }
          const g = clamp(Math.floor(v * (RAMP.length - 1) + hash(x, wy) * 0.6), 0, RAMP.length - 1)
          if (!g) continue
          if (g !== style) { style = g; ctx.fillStyle = `rgba(${ink.join(',')},${0.22 + g * 0.08})` }
          const s = g < 3 ? 2 : g < 6 ? 3 : 4 // the dot grows with the level, never a symbol
          ctx.fillRect(Math.round(px - s / 2), Math.round(py - s / 2), s, s)
        }
      }
    }

    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      if (document.hidden || now - last < 1000 / 15) return
      last = now
      const t = (now - t0) / 1000
      ripples = ripples.filter((r) => t - r.t < (r.big ? 2 : 1.6))
      draw(t)
    }

    // the soft glow follows a mouse only: a finger on a touch screen leaves no mark
    const onMove = (e) => { pointer = e.pointerType === 'mouse' ? { x: e.clientX, y: e.clientY } : null }
    const onLeave = () => { pointer = null }
    // only a press on a button sends a ripple; a click or touch anywhere else is just a click.
    // a day in the graph sends its own wave, and the footer game keeps its own clicks.
    const RIPPLES_FROM = 'button, .key, .btn, [role="button"]'
    const onDown = (e) => {
      const b = e.target.closest?.(RIPPLES_FROM)
      if (!b || b.closest('.hm-cell, .bsq')) return
      ripples.push({ x: e.clientX, y: e.clientY, t: (performance.now() - t0) / 1000 })
    }
    const onWave = (e) => ripples.push({ x: e.detail.x, y: e.detail.y, t: (performance.now() - t0) / 1000, big: true })
    const onScroll = () => { scrollY = window.scrollY || 0; if (reduce) draw(0) }
    const onResize = () => { size(); if (reduce) draw(0) }

    readColours(); size()
    const mo = new MutationObserver(() => { readColours(); if (reduce) draw(0) })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    addEventListener('resize', onResize)
    addEventListener('scroll', onScroll, { passive: true })
    document.fonts?.ready.then(() => { if (alive) { size(); if (reduce) draw(0) } })
    if (reduce) {
      draw(0)
    } else {
      addEventListener('pointermove', onMove, { passive: true })
      document.documentElement.addEventListener('pointerleave', onLeave)
      addEventListener('pointerdown', onDown, { passive: true })
      addEventListener('lambda:wave', onWave)
      raf = requestAnimationFrame(loop)
    }
    return () => {
      alive = false
      cancelAnimationFrame(raf); mo.disconnect()
      removeEventListener('resize', onResize); removeEventListener('scroll', onScroll)
      removeEventListener('pointermove', onMove); removeEventListener('pointerdown', onDown); removeEventListener('lambda:wave', onWave)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas ref={ref} className="ascii-field" aria-hidden />
}
