import { useEffect, useRef } from 'react'
import { drawGlyphs, pack, rgbOf } from '../ascii.js'
import { LOGO_PATH, LOGO_BOX } from './Logo.jsx'

/**
 * The hero: the club's λ in purple dither.
 *
 * The λ is painted once into a 736px square, lit like a glowing object on
 * black: a wide halo, a violet-to-orchid sweep across the strokes, a
 * soft edge and a darker core. That picture is sampled at one value per 4px cell.
 * Every frame each cell looks it up through a moving warp, so the λ breathes
 * and its hook, joint and feet drift on their own. Brightness is
 * ordered-dithered (Bayer 4x4) to five levels of purple and drawn as small
 * square dots. Orchid parts take the alt palette: purple shades only.
 *
 * Interaction
 *  - parts lean away from the pointer and swell when it rests on them
 *  - under the pointer the λ breaks into pure on/off dither
 *  - click or tap to drop a small λ; it grows in place and bobs
 *  - scroll down and a wind leans the λ and blows sparks off it
 * Runs at 30 fps, pauses off screen, one still frame for reduced motion.
 */
const CELL = 4
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)
const MAX_PLANTED = 10
const LENS = 34 // radius of the dither lens under the pointer, in cells
const ART = 736
// where the λ sits in the 736px square
const LS = (ART * 0.9) / LOGO_BOX.h
const LX = ART / 2 - (LOGO_BOX.x + LOGO_BOX.w / 2) * LS
const LY = ART * 0.06 - LOGO_BOX.y * LS
const at = (px, py, r) => [LX + px * LS, LY + py * LS, r]
// the parts that move on their own: hook, joint, right leg, two feet
const HEADS = [at(470, 420, 70), at(683, 880, 95), at(860, 1120, 85), at(420, 1400, 80), at(1020, 1380, 80)]

const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s) }
const smooth = (t) => t * t * (3 - 2 * t)
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = smooth(x - xi), yf = smooth(y - yi)
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1)
  return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf
}
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
const easeOut = (t) => 1 - (1 - t) ** 3

// the glowing λ, painted once per theme. On the dark ground it keeps a bright
// rim and a crisp edge; on white the rim would print as a dark outline, so
// that version has no rim and a softened edge instead
function paintLambda(dark) {
  const c = document.createElement('canvas'); c.width = c.height = ART
  const x = c.getContext('2d')
  x.fillStyle = '#000'; x.fillRect(0, 0, ART, ART)
  // a faint atmosphere round the λ, for a little context
  const air = x.createRadialGradient(ART * 0.5, ART * 0.5, ART * 0.08, ART * 0.5, ART * 0.52, ART * 0.46)
  air.addColorStop(0, 'rgba(130,120,230,.09)'); air.addColorStop(0.5, 'rgba(110,100,210,.04)'); air.addColorStop(1, 'rgba(0,0,0,0)')
  x.fillStyle = air; x.fillRect(0, 0, ART, ART)
  const path = new Path2D(LOGO_PATH)
  x.save(); x.translate(LX, LY); x.scale(LS, LS)
  // halo
  x.shadowColor = 'rgba(150,140,255,.75)'; x.shadowBlur = 70
  x.fillStyle = '#3a3470'; x.fill(path)
  x.shadowBlur = 0
  x.restore()
  const body = document.createElement('canvas'); body.width = body.height = ART
  const bx = body.getContext('2d')
  bx.save(); bx.translate(LX, LY); bx.scale(LS, LS)
  paintBody(bx, path, dark)
  bx.restore()
  if (!dark) x.filter = 'blur(2.5px)'
  x.drawImage(body, 0, 0); x.filter = 'none'
  return c
}

function paintBody(x, path, dark) {
  // violet on the hook and left leg, orchid down the right leg
  const g = x.createLinearGradient(LOGO_BOX.x, LOGO_BOX.y, LOGO_BOX.x + LOGO_BOX.w, LOGO_BOX.y + LOGO_BOX.h)
  const stops = dark ? ['#a9a4f4', '#6f68d0', '#9c55b8', '#d978bf'] : ['#bab6ff', '#8e88ea', '#b268cf', '#e68cd2']
  ;[0, 0.45, 0.62, 1].forEach((o, k) => g.addColorStop(o, stops[k]))
  x.fillStyle = g; x.fill(path)
  // a darker core down the middle of each stroke, so the dither has depth
  x.save(); x.clip(path)
  x.globalCompositeOperation = 'multiply'
  x.lineJoin = 'round'
  x.strokeStyle = dark ? 'rgba(40,25,90,.8)' : 'rgba(40,25,90,.5)'; x.lineWidth = 110; x.filter = 'blur(34px)'
  x.beginPath(); x.moveTo(470, 420); x.lineTo(560, 520); x.lineTo(1020, 1380); x.moveTo(683, 900); x.lineTo(420, 1410); x.stroke()
  x.filter = 'none'
  // a mottled surface: soft light and dark patches, fixed so it never shimmers
  for (let k = 0; k < 140; k++) {
    const px = LOGO_BOX.x + hash(k, 1) * LOGO_BOX.w, py = LOGO_BOX.y + hash(k, 2) * LOGO_BOX.h
    const r = 25 + hash(k, 3) * 70, lit = hash(k, 4) > 0.5
    const b = x.createRadialGradient(px, py, 0, px, py, r)
    b.addColorStop(0, lit ? 'rgba(255,255,255,.22)' : 'rgba(20,10,60,.35)'); b.addColorStop(1, 'rgba(0,0,0,0)')
    x.globalCompositeOperation = lit ? 'lighter' : 'multiply'
    x.fillStyle = b; x.fillRect(px - r, py - r, r * 2, r * 2)
  }
  x.globalCompositeOperation = 'lighter'
  // a bright rim along the edges, on the dark ground only
  if (dark) { x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 22; x.filter = 'blur(6px)'; x.stroke(path); x.filter = 'none' }
  // a sheen across the upper hook
  const sh = x.createRadialGradient(560, 480, 10, 560, 480, 360)
  sh.addColorStop(0, 'rgba(255,255,255,.32)'); sh.addColorStop(1, 'rgba(255,255,255,0)')
  x.fillStyle = sh; x.fillRect(LOGO_BOX.x, LOGO_BOX.y, LOGO_BOX.w, LOGO_BOX.h)
  x.restore()
}
// a small λ for the copies the visitor drops
function smallLambda(art) {
  const s = document.createElement('canvas'); s.width = s.height = 256
  s.getContext('2d').drawImage(art, 0, 0, 256, 256)
  return s
}

export default function DitherField({ avoid, onPlant }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const scene = document.createElement('canvas')
    const sc = scene.getContext('2d', { willReadFrequently: true })
    let cols = 0, rows = 0, w = 0, h = 0, img = null, u32 = null, glyph = null, color = null, masks = null
    let safe = null, pal = null, alt = null, bg = [0, 0, 0], palP = null, altP = null, bgP = 0
    let lum = null, pink = null, mist = null // art brightness, art hue, mist
    let place = null, heads = [], planted = [], sparks = []
    let lensK = 0, mistK = 1
    let pointer = null, scroll = 0, raf = 0, last = 0, visible = true, clock = 0, alive = true
    const t0 = performance.now()
    // one picture for both themes: light mode is the exact inverse of dark,
    // the same dots in the same places, with the palette running the other way
    const art = paintLambda(true)
    const sprite = smallLambda(art)

    const readPalette = () => {
      const cs = getComputedStyle(canvas)
      const get = (n) => rgbOf(cs.getPropertyValue(n).trim() || '#000')
      bg = get('--dither-0')
      pal = [bg, get('--dither-1'), get('--dither-2'), get('--dither-3'), get('--dither-4')]
      alt = [bg, get('--dither-alt-1'), get('--dither-alt-2'), get('--dither-alt-3'), get('--dither-alt-4')]
      palP = pal.map((c) => pack(c)); altP = alt.map((c) => pack(c)); bgP = pack(bg)
      // every lit cell is one square dot with a gap of ground round it: 2px
      // on the dark ground, a fuller 3px on white so the purple reads bold
      // dots grow with the level, and the fullest fills its whole cell, so a
      // solid part of the λ reads as one shape with no grid lines through it
      const sq = (lo, hi) => { const m = new Uint8Array(CELL * CELL); for (let y = lo; y < hi; y++) for (let x = lo; x < hi; x++) m[y * CELL + x] = 1; return m }
      const d2 = sq(1, 3)
      masks = [null, d2, d2, d2, d2]
      mistK = 1 // a field of speckle gives the λ context, the same in both themes
    }

    const sample = (draw) => {
      const c = document.createElement('canvas'); c.width = cols; c.height = rows
      const x = c.getContext('2d', { willReadFrequently: true })
      x.fillStyle = '#000'; x.fillRect(0, 0, cols, rows)
      draw(x)
      return x.getImageData(0, 0, cols, rows).data
    }

    const layout = () => {
      const r = canvas.parentElement.getBoundingClientRect()
      if (r.width < 1 || r.height < 1) return false
      w = r.width; h = r.height
      cols = Math.ceil(w / CELL); rows = Math.ceil(h / CELL)
      // one canvas pixel per screen pixel, so every dot stays crisp
      canvas.width = cols * CELL; canvas.height = rows * CELL
      canvas.style.width = canvas.width + 'px'; canvas.style.height = canvas.height + 'px'
      scene.width = cols; scene.height = rows
      img = ctx.createImageData(cols * CELL, rows * CELL)
      u32 = new Uint32Array(img.data.buffer)
      const n = cols * rows
      glyph = new Uint8Array(n); color = new Uint32Array(n)
      const narrow = w < 900

      // the λ stands centred in the space right of the copy
      const size = narrow ? Math.min(rows * 0.8, cols * 1.05) : rows * 0.98
      place = { size, s: size / ART, ox: cols * (narrow ? 0.5 : 0.68) - size / 2, oy: (rows - size) / 2 }
      // a faint still mist so the ground is never flat
      mist = new Float32Array(n)
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) mist[y * cols + x] = noise(x * 0.035, y * 0.035) ** 4 * 0.12
      lum = new Float32Array(n); pink = new Uint8Array(n)
      const pd = sample((x) => x.drawImage(art, place.ox, place.oy, size, size))
      for (let i = 0; i < n; i++) {
        const R = pd[i * 4], G = pd[i * 4 + 1], B = pd[i * 4 + 2]
        lum[i] = clamp((Math.max(R, G, B) / 255 - 0.06) / 0.86) ** 1.6
        pink[i] = R > B * 0.78 && R > G * 1.15 ? 1 : 0
      }
      // a light blur rather than a sharpen, so the edge fades with no ring
      const soft = new Float32Array(n)
      for (let y = 1; y < rows - 1; y++) for (let x = 1; x < cols - 1; x++) {
        const i = y * cols + x
        soft[i] = (lum[i - 1] + lum[i + 1] + lum[i - cols] + lum[i + cols] + lum[i]) / 5
      }
      // the art fades out well inside its square, so no straight edge shows
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const u = (x - place.ox) / size, v = (y - place.oy) / size
        const e = Math.min(u, 1 - u, v, 1 - v)
        const i = y * cols + x
        const base = clamp(lum[i] + (lum[i] - soft[i]) * 1.4)
        lum[i] = base * smooth(clamp(e / 0.16))
      }
      const s = place.s
      heads = HEADS.map(([cx, cy, rad], k) => ({
        x: place.ox + cx * s, y: place.oy + cy * s, R: rad * s,
        phase: k * 1.7 + 0.4, lean: heads[k]?.lean ?? 0, vel: 0, open: 0, ox: 0, oy: 0, shed: k * 0.2, k,
      }))

      safe = new Float32Array(n).fill(1)
      const el = avoid && canvas.closest('section')?.querySelector(avoid)
      if (el) {
        const a = el.getBoundingClientRect()
        const c0 = (a.left - r.left - 40) / CELL, c1 = (a.right - r.left + 40) / CELL
        const r0 = (a.top - r.top - 30) / CELL, r1 = (a.bottom - r.top + 30) / CELL
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
          const dx = Math.max(c0 - x, 0, x - c1), dy = Math.max(r0 - y, 0, y - r1)
          safe[y * cols + x] = clamp(Math.hypot(dx, dy) / 10, 0.12, 1)
        }
      }
    }

    // ---------------- the dropped copies and sparks, drawn on the scene ----------------
    const paintPlanted = (t) => {
      sc.setTransform(1, 0, 0, 1, 0, 0)
      sc.globalCompositeOperation = 'source-over'
      sc.fillStyle = '#000'; sc.fillRect(0, 0, cols, rows)
      sc.globalCompositeOperation = 'lighter'
      planted.forEach((f) => {
        const grow = easeOut(clamp((t - f.born) / 1.4))
        if (grow <= 0) return
        const R = f.R * grow * (1 + Math.sin(t * 1.2 + f.phase) * 0.04)
        const hx = f.x + f.lean * R * 0.4 + scroll * R * 0.3
        const hy = f.y + Math.sin(t * 0.9 + f.phase) * R * 0.06
        sc.save(); sc.translate(hx, hy); sc.rotate(f.spin + f.lean * 0.3)
        sc.drawImage(sprite, -R, -R, R * 2, R * 2)
        sc.restore()
        f.head = { x: hx, y: hy, R }
      })
      sc.globalCompositeOperation = 'source-over'
      sc.fillStyle = 'rgba(255,255,255,.75)'
      sparks.forEach((p) => { sc.fillRect(p.x, p.y, 1, 1) })
    }

    // ---------------- motion ----------------
    const step = (dt, t) => {
      // the lens eases in when the pointer arrives and out when it leaves
      lensK += ((pointer ? 1 : 0) - lensK) * Math.min(1, dt * 6)
      const shed = (x, y, R) => sparks.length < 160 && sparks.push({
        x: x + (Math.random() - 0.5) * R, y: y + (Math.random() - 0.5) * R * 0.6,
        vx: 2 + Math.random() * 3, vy: -2 + Math.random() * 2, life: 1,
      })
      const spring = (f) => { f.vel += (-f.lean * 8 - f.vel * 3) * dt; f.lean += f.vel * dt }
      heads.forEach((hd) => {
        spring(hd)
        const near = pointer ? Math.hypot(pointer.x - hd.x, pointer.y - hd.y) < hd.R * 0.9 : false
        hd.open += ((near ? 1 : 0) - hd.open) * dt * 3
        hd.ox = Math.sin(t * 0.7 + hd.phase) * hd.R * 0.06 + hd.lean * hd.R * 0.3 + scroll * hd.R * 0.2
        hd.oy = Math.cos(t * 0.55 + hd.phase) * hd.R * 0.05 + Math.abs(hd.lean) * hd.R * 0.06
        hd.shed += dt * (0.05 + scroll * 2.5)
        if (hd.shed > 1) { hd.shed = 0; shed(hd.x + hd.ox, hd.y + hd.oy, hd.R) }
      })
      planted.forEach((f) => {
        spring(f)
        f.shed += dt * (0.04 + scroll * 2.5)
        if (f.head && f.shed > 1) { f.shed = 0; shed(f.head.x, f.head.y, f.head.R) }
      })
      sparks.forEach((p) => {
        p.vx += (3 + scroll * 22 + Math.sin(t + p.y * 0.1) * 3 - p.vx) * dt * 0.8
        p.vy += (-1.5 - p.vy) * dt * 0.6
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 0.15
      })
      sparks = sparks.filter((p) => p.life > 0 && p.x < cols + 4 && p.y > -4)
    }

    // ---------------- warp, dither and draw ----------------
    const render = (t) => {
      if (!place) return
      paintPlanted(t)
      const src = sc.getImageData(0, 0, cols, rows).data
      const { size, oy } = place
      const bottom = oy + size
      const tick = Math.floor(t * 12)
      // the whole λ breathes and leans a little from its feet
      const sway = Math.sin(t * 0.5) * 0.6 + Math.sin(t * 0.23 + 1) * 0.4 + scroll * size * 0.04
      const cx = place.ox + size / 2, cy = oy + size / 2
      const breathe = Math.sin(t * 0.8) * 0.012
      for (let y = 0; y < rows; y++) {
        const free = clamp((bottom - y) / size) ** 1.6
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x
          let dx = sway * free + (x - cx) * breathe
          let dy = (y - cy) * breathe, glow = 0
          for (let k = 0; k < heads.length; k++) {
            const hd = heads[k]
            const ex = x - hd.x, ey = y - hd.y
            if (ex > hd.R * 1.4 || ex < -hd.R * 1.4 || ey > hd.R * 1.4 || ey < -hd.R * 1.4) continue
            const wgt = Math.exp(-(ex * ex + ey * ey) / (hd.R * hd.R * 0.55))
            if (wgt < 0.01) continue
            dx += wgt * hd.ox; dy += wgt * hd.oy
            // resting the pointer on a part swells it: sample nearer its centre
            const zoom = hd.open * 0.14 + Math.sin(t * 1.1 + hd.phase) * 0.02
            dx += ex * zoom * wgt; dy += ey * zoom * wgt
            glow += wgt * (hd.open * 0.25 + 0.06 * Math.sin(t * 1.3 + hd.phase))
          }
          // under the pointer the λ breaks up into pure dither: the dots
          // scatter and drop to on/off, strongest at the centre of the lens
          let lens = 0
          if (pointer) {
            const d = Math.hypot(x - pointer.x, y - pointer.y)
            if (d < LENS) lens = smooth(clamp((1 - d / LENS) * 1.8)) * lensK
          }
          if (lens > 0) {
            dx += (hash(x, y + tick) - 0.5) * lens * 12
            dy += (hash(y + 7, x - tick) - 0.5) * lens * 12
          }
          const sx = Math.round(x - dx), sy = Math.round(y - dy)
          let v = 0, pk = 0
          if (sx >= 0 && sx < cols && sy >= 0 && sy < rows) { const s = sy * cols + sx; v = lum[s]; pk = pink[s] }
          v *= 1 + glow
          const j = i * 4
          const m = Math.max(src[j], src[j + 1], src[j + 2]) / 255
          if (m > 0.02) { if (m > v) pk = src[j] > src[j + 2] * 0.78 ? 1 : 0; v += m * (1 - v * 0.6) }
          v += mist[i] * mistK
          v *= safe[i]
          // ordered dither down to five levels of purple; inside the lens,
          // one bit only: a dot is either off or fully lit
          const th = BAYER[(x & 3) + (y & 3) * 4]
          let lvl = clamp(Math.floor(v * 4 + th), 0, 4)
          if (lens > th) lvl = v * 1.25 > th ? 4 : 0
          glyph[i] = lvl
          color[i] = (pk ? altP : palP)[lvl]
        }
      }
      drawGlyphs(u32, cols, rows, CELL, masks, glyph, color, bgP)
      ctx.putImageData(img, 0, 0)
    }

    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      if (!visible || now - last < 1000 / 30) return
      const dt = Math.min(0.1, (now - (last || now)) / 1000)
      last = now
      clock = (now - t0) / 1000
      step(dt, clock)
      render(clock)
    }

    // ---------------- input ----------------
    let prev = null
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      const p = { x: (e.clientX - r.left) / CELL, y: (e.clientY - r.top) / CELL }
      if (prev) {
        const vx = p.x - prev.x
        ;[...heads, ...planted].forEach((f) => {
          const hd = f.head ?? f
          const reach = (hd.R ?? 20) * 1.3
          const dist = Math.hypot(hd.x - p.x, hd.y - p.y)
          if (dist < reach) f.vel += vx * (1 - dist / reach) * 0.12
        })
      }
      prev = p; pointer = p
    }
    const onLeave = () => { pointer = null; prev = null }
    // clicks no longer drop extra λ copies; kept here unused in case that comes back
    // eslint-disable-next-line no-unused-vars
    const onClick = (e) => {
      if (e.target.closest('a, button')) return
      const r = canvas.getBoundingClientRect()
      const x = (e.clientX - r.left) / CELL, y = (e.clientY - r.top) / CELL
      planted.push({
        x, y: clamp(y, 10, rows - 10),
        R: place.size * (0.07 + Math.random() * 0.05),
        spin: (Math.random() - 0.5) * 0.5, phase: Math.random() * 10,
        lean: 0, vel: 0, shed: 0, born: reduce ? -99 : clock,
      })
      if (planted.length > MAX_PLANTED) planted.shift()
      onPlant?.(planted.length)
      if (reduce) render(0)
    }
    const onScroll = () => {
      const r = canvas.getBoundingClientRect()
      scroll = clamp(-r.top / Math.max(1, r.height * 0.7))
    }

    readPalette(); layout(); render(0)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(canvas)
    const mo = new MutationObserver(() => { readPalette(); layout(); render(clock) })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    const ro = new ResizeObserver(() => { layout(); render(clock) })
    ro.observe(canvas.parentElement)
    document.fonts?.ready.then(() => { if (alive) { layout(); render(clock) } })

    const host = canvas.closest('section') ?? canvas
    if (!reduce) {
      raf = requestAnimationFrame(loop)
      host.addEventListener('pointermove', onMove)
      host.addEventListener('pointerleave', onLeave)
      addEventListener('scroll', onScroll, { passive: true })
      onScroll()
    }
    return () => {
      alive = false
      cancelAnimationFrame(raf); io.disconnect(); mo.disconnect(); ro.disconnect()
      host.removeEventListener('pointermove', onMove); host.removeEventListener('pointerleave', onLeave)
      removeEventListener('scroll', onScroll)
    }
  }, [avoid, onPlant])

  return <canvas ref={ref} className="dither-field" aria-hidden />
}
