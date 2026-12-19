import { useEffect, useRef } from 'react'
import { RAMP, rgbOf } from '../ascii.js'
import { CELL, K, hash, noise, clamp } from './AsciiSky.jsx'

/**
 * The same dot field as the top of each page, set still behind one section so the
 * page below the top still looks like the same site. Two layers of dot only (small
 * and faint, big and bright), no motion, and it never reacts to the pointer.
 * `seed` picks a different patch of the field for each section.
 */
export default function DotBand({ seed = 0 }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext('2d')
    const draw = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight
      const dpr = Math.min(devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const ink = rgbOf(getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim() || '#7a3cc8')
      const cols = Math.ceil(w / CELL), rows = Math.ceil(h / CELL)
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const n = noise(x * 0.09 * K + seed * 13.1, (y + seed * 97) * 0.09 * K)
          const v = clamp((n - 0.52) * 1.6) * 0.5
          const g = clamp(Math.floor(v * (RAMP.length - 1) + hash(x, y + seed * 97) * 0.6), 0, RAMP.length - 1)
          if (!g) continue
          const big = g >= RAMP.length / 2 - 1
          ctx.fillStyle = `rgba(${ink.join(',')},${big ? 0.7 : 0.3})`
          const s = big ? 4 : 2
          ctx.fillRect(Math.round(x * CELL + CELL / 2 - s / 2), Math.round(y * CELL + CELL / 2 - s / 2), s, s)
        }
      }
    }
    draw()
    const ro = new ResizeObserver(draw); ro.observe(canvas)
    const mo = new MutationObserver(draw)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => { ro.disconnect(); mo.disconnect() }
  }, [seed])
  return <canvas ref={ref} className="dot-band" aria-hidden />
}
