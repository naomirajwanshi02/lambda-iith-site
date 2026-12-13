import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { contributions as C } from '../content.js'
import './Contributions.css'

// contributions in a day -> colour level (0 to 4)
const levelOf = (n) => (n === 0 ? 0 : n <= 1 ? 1 : n <= 3 ? 2 : n <= 5 ? 3 : 4)
// same "random" numbers every load, so the placeholder grid doesn't jump around
function seeded(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647 }
const fmt = (d, o) => d.toLocaleDateString('en', o)
const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function buildGrid() {
  const rand = seeded(42)
  const end = new Date(`${C.end}T00:00`)
  end.setDate(end.getDate() + ((7 - end.getDay()) % 7)) // run to Sunday
  const start = new Date(end)
  start.setDate(end.getDate() - (C.weeks * 7 - 1)) // a Monday
  let total = 0
  const rows = DAYS.map(() => []) // rows[day][week]
  for (let w = 0; w < C.weeks; w++) {
    for (let d = 0; d < 7; d++) {
      const date = new Date(start); date.setDate(start.getDate() + w * 7 + d)
      let n
      if (C.daily) n = C.daily[key(date)] || 0
      else {
        // placeholder: quieter weekends and a slow seasonal swell
        const swell = 0.5 + 0.5 * Math.sin((w / C.weeks) * Math.PI * 2)
        n = Math.floor(rand() ** 1.4 * (d >= 5 ? 3 : 6 + swell * 3))
      }
      total += n
      rows[d].push({ n, level: levelOf(n), date, w, d })
    }
  }
  return { rows, total, start, end }
}

// The day box lives on the page itself (not inside the graph's scroller, which would
// crop it) and is placed from the square's spot on screen: above it when there's
// room under the header, otherwise below, and always kept inside the window.
function DayBox({ tip }) {
  const ref = useRef(null)
  const [pos, setPos] = useState(null)
  useLayoutEffect(() => {
    const { offsetWidth: w, offsetHeight: h } = ref.current, r = tip.rect, gap = 8, m = 8
    const header = document.querySelector('.header-wrap')?.getBoundingClientRect().bottom ?? 0
    let top = r.top - h - gap
    if (top < header + m) top = r.bottom + gap
    if (top + h > innerHeight - m) top = Math.max(header + m, r.top - h - gap)
    const left = Math.min(Math.max(m, r.left + r.width / 2 - w / 2), innerWidth - w - m)
    setPos({ left, top })
  }, [tip])
  return createPortal(
    <div ref={ref} className="tip" role="status" style={pos ? pos : { visibility: 'hidden' }}>
      <strong>{tip.n} {tip.n === 1 ? 'contribution' : 'contributions'}</strong>
      <span>{fmt(tip.date, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
    </div>,
    document.body,
  )
}

// A year of days packed edge to edge: weekday rows, week columns, deeper purple
// for busier days. Hover or tap a square for its count; click one and a wave runs out across every square,
// each breaking into a dot and rebuilding, like the dot field behind the page.
export default function Contributions() {
  const root = useRef(null)
  const block = useRef(null)
  const [tip, setTip] = useState(null)
  const [focusLevel, setFocusLevel] = useState(null)
  const { rows, total, start, end } = useMemo(buildGrid, [])
  const range = `${fmt(start, { month: 'short', day: 'numeric', year: 'numeric' })} to ${fmt(end, { month: 'short', day: 'numeric', year: 'numeric' })}`
  const weekStart = (w) => rows[0][w].date

  // the page's one reveal: the block weaves in week by week as the panel arrives
  useGSAP(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.from(gsap.utils.toArray('.hx .hx-cell', root.current), {
      opacity: 0, duration: 0.3, ease: 'none', clearProps: 'opacity',
      stagger: (i, el) => Number(el.dataset.w) * 0.018,
      scrollTrigger: { trigger: '.contrib-card', start: 'top 75%' },
    })
  }, { scope: root })

  const cellAt = (e) => e.target.closest?.('.hx .hx-cell')
  const showTip = (el) => {
    const c = rows[Number(el.dataset.d)][Number(el.dataset.w)]
    setTip({ ...c, el, rect: el.getBoundingClientRect() })
  }
  const onClick = (e) => {
    const el = cellAt(e)
    if (!el) return
    showTip(el)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cw = Number(el.dataset.w), cd = Number(el.dataset.d)
    // the wave crosses every square, one step of distance at a time
    block.current.querySelectorAll('.hx-cell').forEach((c) => {
      const dist = Math.hypot(Number(c.dataset.w) - cw, Number(c.dataset.d) - cd)
      c.style.setProperty('--d', `${Math.round(dist) * 28}ms`)
      c.classList.remove('rip'); void c.offsetWidth; c.classList.add('rip')
    })
  }
  // keep the box on its square while the page or the graph scrolls
  useEffect(() => {
    if (!tip) return
    const follow = () => setTip((t) => t && { ...t, rect: t.el.getBoundingClientRect() })
    addEventListener('scroll', follow, { passive: true, capture: true }); addEventListener('resize', follow)
    return () => { removeEventListener('scroll', follow, { capture: true }); removeEventListener('resize', follow) }
  }, [tip?.el])
  const onMove = (e) => { if (e.pointerType !== 'mouse') return; const el = cellAt(e); el ? showTip(el) : setTip(null) }

  return (
    <section className="section container" ref={root} id="contributions">
      <div className="sec-head">
        <h2 className="h2">Our contributions</h2>
        <p>{C.blurb}</p>
      </div>

      <div className={`contrib-card card ${focusLevel !== null ? 'focusing' : ''}`}>
        <div className="hm-head">
          <p className="hm-title"><strong className="num">{total.toLocaleString()}</strong> contributions</p>
          <p className="hm-range">{range}</p>
        </div>

        <div className="hm-scroll">
          <div className="hx" ref={block} style={{ '--weeks': C.weeks }} onPointerMove={onMove} onPointerLeave={(e) => e.pointerType === 'mouse' && setTip(null)} onClick={onClick} aria-hidden>
            {rows.map((row, d) => (
              <div className="hx-row" key={d}>
                <span className="hx-label">{d % 2 === 0 ? DAYS[d] : ''}</span>
                <div className="hx-cells">
                  {row.map((c) => (
                    <span key={c.w} data-w={c.w} data-d={d}
                      className={`hx-cell l${c.level} ${focusLevel === c.level ? 'match' : ''}`}
                      onAnimationEnd={(e) => e.currentTarget.classList.remove('rip')} />
                  ))}
                </div>
              </div>
            ))}

            <div className="hx-row hx-axis">
              <span className="hx-label" />
              <div className="hx-cells">
                {Array.from({ length: C.weeks }, (_, w) => {
                  const d = weekStart(w), first = w === 0 || d.getMonth() !== weekStart(w - 1).getMonth()
                  return <span key={w}>{first ? fmt(d, { month: 'short' }) : ''}</span>
                })}
              </div>
            </div>

            {tip && <DayBox tip={tip} />}
          </div>
        </div>

        {/* the same story for screen readers */}
        <ul className="visually-hidden">
          <li>{total} contributions from {range}.</li>
        </ul>

        <div className="hm-legend" onPointerLeave={() => setFocusLevel(null)}>
          <span className="hm-note">Tap a square for its day.</span>
          <span className="hm-scale">
            <span>Less</span>
          {[0, 1, 2, 3, 4].map((l) => (
            <button key={l} className="hx-key" aria-label={`Highlight level ${l + 1} of 5`}
              onPointerEnter={() => setFocusLevel(l)} onFocus={() => setFocusLevel(l)} onBlur={() => setFocusLevel(null)}>
              <span className={`hx-cell hx-swatch l${l}`} aria-hidden />
            </button>
          ))}
            <span>More</span>
          </span>
        </div>
      </div>
    </section>
  )
}
