import { useEffect, useRef, useState } from 'react'
import './BugSquash.css'

/**
 * Bug Squash: a 30 second round in the footer, drawn in the same square dots
 * as the hero. Dotted bugs crawl across the strip; click or tap one to squash
 * it into a puff of dots. The odd bright bug is quicker and worth three.
 * Keyboard: arrows move a dotted crosshair, Space or Enter squashes.
 * It sits still until someone plays, and pauses off screen.
 */
const P = 4 // one game pixel is a 4px cell: a 3px dot with a 1px gap
const ROWS = 26
const ROUND = 30

const FRAMES = [
  ['1000001', '0101010', '0011100', '1111111', '0011100', '0101010', '1000001'],
  ['0100010', '0101010', '0011100', '0111110', '0011100', '0101010', '0100010'],
].map((f) => f.map((r) => [...r].map((c) => c === '1')))
const BW = 7, BH = 7
const BEST = 'lambda-squash-best'
// the controls' icons and lettering are drawn in dots, on a 7-row grid, inside
// buttons with smooth, solid outlines. Each word is one path, not a dot per element.
const GLYPHS = {
  play: ['1000', '1100', '1110', '1111', '1110', '1100', '1000'],
  pause: ['11011', '11011', '11011', '11011', '11011', '11011', '11011'],
  x: ['1000001', '0100010', '0010100', '0001000', '0010100', '0100010', '1000001'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
}
function Ic({ name, cell = 2.5 }) {
  const parts = name.split(' ').map((k) => GLYPHS[k])
  const dot = cell * 0.8
  let x = 0, d = ''
  parts.forEach((g, gi) => {
    g.forEach((row, y) => [...row].forEach((c, i) => { if (c === '1') d += `M${(x + i) * cell} ${y * cell}h${dot}v${dot}h-${dot}z` }))
    x += g[0].length + (gi === 0 && parts.length > 1 ? 4 : 1) // a clear gap after the icon
  })
  const w = (x - 1) * cell, h = 7 * cell
  return <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden><path d={d} fill="currentColor" /></svg>
}
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s) }

export default function BugSquash() {
  const wrap = useRef(null), cvs = useRef(null), ctl = useRef({})
  const [hud, setHud] = useState(() => ({ score: 0, left: ROUND, best: Number(localStorage.getItem(BEST) || 0), state: 'idle', escaped: 0 }))

  useEffect(() => {
    const canvas = cvs.current, ctx = canvas.getContext('2d')
    let w = 0, cols = 0, raf = 0, last = 0, visible = true, colors = {}
    const g = { state: 'idle', t: 0, score: 0, escaped: 0, bugs: [], bits: [], next: 0, aim: null, shown: -1 }

    // a few bugs resting in place, so the strip says what it is before play
    const pose = () => { g.bugs = [0.16, 0.84].map((f, i) => ({ x: cols * f, y: 7 + i * 5, vx: 0, ph: i, gold: i === 1, frame: i % 2 })) }

    const readColors = () => {
      const cs = getComputedStyle(document.documentElement)
      const v = (n) => cs.getPropertyValue(n).trim()
      colors = { bug: v('--dither-3'), gold: v('--dither-4'), bit: v('--dither-2'), dot: v('--color-rule-2'), aim: v('--color-accent') }
    }
    const size = () => {
      w = wrap.current.clientWidth
      const dpr = Math.min(devicePixelRatio || 1, 2)
      cols = Math.floor(w / P)
      canvas.width = cols * P * dpr; canvas.height = ROWS * P * dpr
      canvas.style.width = `${cols * P}px`; canvas.style.height = `${ROWS * P}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (g.state === 'idle') pose()
      draw()
    }
    const dot = (x, y, s = P - 1) => ctx.fillRect(Math.round(x) * P, Math.round(y) * P, s, s)

    const start = () => {
      Object.assign(g, { state: 'run', t: 0, score: 0, escaped: 0, bugs: [], bits: [], next: 0.2, shown: -1 })
      setHud((h) => ({ ...h, score: 0, escaped: 0, left: ROUND, state: 'run' }))
    }
    // the X: leave the round and put the strip back to rest
    const exit = () => {
      Object.assign(g, { state: 'idle', bits: [], aim: null }); pose(); draw()
      setHud((h) => ({ ...h, score: 0, escaped: 0, left: ROUND, state: 'idle' }))
    }
    const end = () => {
      g.state = 'over'
      setHud((h) => {
        const best = Math.max(h.best, g.score)
        try { localStorage.setItem(BEST, String(best)) } catch { /* private mode */ }
        return { ...h, score: g.score, escaped: g.escaped, best, left: 0, state: 'over' }
      })
    }
    const spawn = () => {
      const fromLeft = Math.random() < 0.5, gold = Math.random() < 0.12
      const pace = 10 + g.t * 0.7 + Math.random() * 8
      g.bugs.push({ x: fromLeft ? -BW : cols, y: 2 + Math.random() * (ROWS - BH - 4), vx: (fromLeft ? 1 : -1) * pace * (gold ? 1.7 : 1), ph: Math.random() * 6, gold, frame: 0 })
    }
    const burst = (b) => {
      for (let i = 0; i < 14; i++) {
        const a = Math.random() * Math.PI * 2, s = 8 + Math.random() * 18
        g.bits.push({ x: b.x + BW / 2, y: b.y + BH / 2, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.5 + Math.random() * 0.3, gold: b.gold })
      }
    }
    // squash whatever is under a game-pixel point; a near miss still counts
    const squashAt = (gx, gy) => {
      if (g.state !== 'run') return
      for (let i = g.bugs.length - 1; i >= 0; i--) {
        const b = g.bugs[i]
        if (gx > b.x - 2 && gx < b.x + BW + 2 && gy > b.y - 2 && gy < b.y + BH + 2) {
          g.bugs.splice(i, 1); burst(b); g.score += b.gold ? 3 : 1
          setHud((h) => ({ ...h, score: g.score }))
          return
        }
      }
      g.bits.push({ x: gx, y: gy, vx: 0, vy: 0, life: 0.2, miss: true })
    }

    const step = (dt) => {
      g.t += dt
      const left = Math.max(0, Math.ceil(ROUND - g.t))
      if (left !== g.shown) { g.shown = left; setHud((h) => ({ ...h, left })) }
      if (g.t >= ROUND) return end()
      g.next -= dt
      if (g.next <= 0) { spawn(); g.next = Math.max(0.35, 1.1 - g.t * 0.025) * (0.6 + Math.random() * 0.8) }
      for (const b of g.bugs) {
        b.x += b.vx * dt; b.ph += dt * 6
        b.y = Math.min(ROWS - BH - 1, Math.max(1, b.y + Math.sin(b.ph) * dt * 6))
        b.frame = Math.floor(b.ph) % 2
      }
      const gone = g.bugs.filter((b) => b.x < -BW - 1 || b.x > cols + 1).length
      if (gone) { g.escaped += gone; setHud((h) => ({ ...h, escaped: g.escaped })) }
      g.bugs = g.bugs.filter((b) => b.x >= -BW - 1 && b.x <= cols + 1)
    }
    const stepBits = (dt) => {
      for (const p of g.bits) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.9; p.vy *= 0.9; p.life -= dt }
      g.bits = g.bits.filter((p) => p.life > 0)
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, ROWS * P)
      ctx.fillStyle = colors.dot
      for (let y = 1; y < ROWS; y += 3) for (let x = 0; x < cols; x++) if (hash(x, y) > 0.94) dot(x, y, 2)
      for (const b of g.bugs) {
        ctx.fillStyle = b.gold ? colors.gold : colors.bug
        FRAMES[b.frame].forEach((row, j) => row.forEach((on, i) => on && dot(b.x + i, b.y + j)))
      }
      for (const p of g.bits) {
        ctx.globalAlpha = Math.min(1, p.life * 3)
        ctx.fillStyle = p.miss ? colors.dot : p.gold ? colors.gold : colors.bit
        dot(p.x, p.y, p.miss ? 2 : P - 1)
      }
      ctx.globalAlpha = 1
      if (g.aim) {
        ctx.fillStyle = colors.aim
        const { x, y } = g.aim
        for (const [dx, dy] of [[-3, 0], [-2, 0], [2, 0], [3, 0], [0, -3], [0, -2], [0, 2], [0, 3]]) dot(x + dx, y + dy, 2)
      }
    }

    const loop = (t) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t
      if (!visible || g.state === 'idle') return
      if (g.state === 'run') step(dt)
      stepBits(dt)
      draw()
    }

    const onPoint = (e) => {
      e.preventDefault(); canvas.focus({ preventScroll: true }); g.aim = null
      const r = canvas.getBoundingClientRect()
      squashAt((e.clientX - r.left) / P, (e.clientY - r.top) / P)
    }
    const onKey = (e) => {
      if (g.state !== 'run') return
      const moves = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }
      if (moves[e.key]) {
        e.preventDefault()
        g.aim ??= { x: Math.floor(cols / 2), y: Math.floor(ROWS / 2) }
        g.aim.x = Math.min(cols - 2, Math.max(1, g.aim.x + moves[e.key][0]))
        g.aim.y = Math.min(ROWS - 2, Math.max(1, g.aim.y + moves[e.key][1]))
        draw()
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        g.aim ??= { x: Math.floor(cols / 2), y: Math.floor(ROWS / 2) }
        squashAt(g.aim.x, g.aim.y)
        draw()
      }
    }

    // pause holds the clock and the bugs where they are; resume carries on from there
    const pause = () => {
      if (g.state === 'run') { g.state = 'paused'; setHud((h) => ({ ...h, state: 'paused' })) }
      else if (g.state === 'paused') { g.state = 'run'; last = 0; setHud((h) => ({ ...h, state: 'run' })); canvas.focus({ preventScroll: true }) }
    }
    ctl.current = { start: () => { start(); canvas.focus({ preventScroll: true }) }, exit, pause }
    readColors(); size()
    const ro = new ResizeObserver(size); ro.observe(wrap.current)
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; last = 0 }); io.observe(canvas)
    const mo = new MutationObserver(() => { readColors(); draw() })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    canvas.addEventListener('pointerdown', onPoint); canvas.addEventListener('keydown', onKey)
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); mo.disconnect(); canvas.removeEventListener('pointerdown', onPoint); canvas.removeEventListener('keydown', onKey) }
  }, [])

  const hint = hud.state === 'run'
    ? 'Click or tap the bugs. Bright ones are worth 3.'
    : hud.state === 'paused'
      ? 'Paused. Press play to carry on, or the X to stop.'
    : hud.state === 'over'
      ? `Time. You squashed ${hud.score}${hud.escaped ? `, ${hud.escaped} got away` : ''}. Play again?`
      : 'Squash as many bugs as you can in 30 seconds. Arrows and Space work too.'
  const pad = (n) => String(n).padStart(3, '0')
  return (
    <section className="bsq" aria-label="Bug Squash, a small game">
      <div className="bsq-bar">
        <strong>Bug Squash</strong>
        <span className="bsq-score mono">
          {pad(hud.score)}<span>{hud.state === 'run' || hud.state === 'paused' ? `0:${String(hud.left).padStart(2, '0')}` : `best ${pad(hud.best)}`}</span>
        </span>
      </div>
      <div ref={wrap} className="bsq-stage">
        <canvas ref={cvs} tabIndex={hud.state === 'run' ? 0 : -1} aria-label="Bug Squash game. Click bugs to squash them, or use the arrow keys and Space." />
        {hud.state === 'run' || hud.state === 'paused'
          ? (
            <div className="bsq-ctrls">
              <button className="bsq-key" aria-label={hud.state === 'paused' ? 'Resume the game' : 'Pause the game'} onClick={() => ctl.current.pause()}>
                <Ic name={hud.state === 'paused' ? 'play' : 'pause'} />
              </button>
              <button className="bsq-key" aria-label="Stop the game" onClick={() => ctl.current.exit()}><Ic name="x" /></button>
            </div>
          )
          : <button className="bsq-play" aria-label={hud.state === 'over' ? 'Play again' : 'Play Bug Squash'} onClick={() => ctl.current.start()}><Ic name="play P L A Y" cell={3} /></button>}
      </div>
      <p className="bsq-hint" aria-live="polite">{hint}</p>
    </section>
  )
}
