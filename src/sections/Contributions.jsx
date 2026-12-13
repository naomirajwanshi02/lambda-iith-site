import { useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { contributions as C } from '../content.js'
import './Contributions.css'

// contributions in a day -> colour level; the legend shows these same ranges
const LEVELS = ['0', '1', '2–3', '4–5', '6+']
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
  const events = Object.fromEntries(C.events.map((e) => [e.date, e]))
  const marks = {}
  let total = 0
  const rows = DAYS.map(() => []) // rows[day][week]
  for (let w = 0; w < C.weeks; w++) {
    for (let d = 0; d < 7; d++) {
      const date = new Date(start); date.setDate(start.getDate() + w * 7 + d)
      const ev = events[key(date)]
      let n
      if (C.daily) n = C.daily[key(date)] || 0
      else {
        // placeholder: quieter weekends, a slow seasonal swell, a lift on event days
        const swell = 0.5 + 0.5 * Math.sin((w / C.weeks) * Math.PI * 2)
        n = Math.floor(rand() ** 1.4 * (d >= 5 ? 3 : 6 + swell * 3))
        if (ev) n += 4
      }
      if (ev) (marks[w] ||= []).push(ev)
      total += n
      rows[d].push({ n, level: levelOf(n), date, ev, w, d })
    }
  }
  return { rows, marks, total, start, end }
}

// A year of days packed edge to edge: weekday rows, week columns, deeper purple
// for busier days. Milestones are ticks above their week. Hover or tap a square
// for its count; click one and a wave runs out from it through the squares.
export default function Contributions() {
  const root = useRef(null)
  const block = useRef(null)
  const [tip, setTip] = useState(null)
  const [focusLevel, setFocusLevel] = useState(null)
  const { rows, marks, total, start, end } = useMemo(buildGrid, [])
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
    const b = block.current.getBoundingClientRect(), r = el.getBoundingClientRect()
    const c = rows[Number(el.dataset.d)][Number(el.dataset.w)]
    const x = r.left - b.left + r.width / 2
    // top rows open the box below the square, so it never runs out of the card;
    // squares near either end pin it to that side
    setTip({ ...c, x, y: c.d < 3 ? r.bottom - b.top : r.top - b.top, below: c.d < 3, edge: x < 140 ? 'start' : x > b.width - 140 ? 'end' : '' })
  }
  const onClick = (e) => {
    const el = cellAt(e)
    if (!el) return
    showTip(el)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cw = Number(el.dataset.w), cd = Number(el.dataset.d)
    block.current.querySelectorAll('.hx-cell').forEach((c) => {
      c.style.setProperty('--d', `${Math.hypot(Number(c.dataset.w) - cw, Number(c.dataset.d) - cd) * 22}ms`)
      c.classList.remove('rip'); void c.offsetWidth; c.classList.add('rip')
    })
  }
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
            <div className="hx-row hx-marks">
              <span className="hx-label" />
              <div className="hx-cells">
                {Array.from({ length: C.weeks }, (_, w) => <span key={w} className={marks[w] ? 'on' : ''} />)}
              </div>
            </div>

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

            {tip && (
              <div className={`tip ${tip.below ? 'below' : ''} ${tip.edge}`} style={{ left: tip.x, top: tip.y }}>
                <strong>{tip.n} {tip.n === 1 ? 'contribution' : 'contributions'}</strong>
                <span>{fmt(tip.date, { weekday: 'short', month: 'short', day: 'numeric' })}{tip.ev ? `, ${tip.ev.label}` : ''}</span>
              </div>
            )}
          </div>
        </div>

        {/* the same story for screen readers */}
        <ul className="visually-hidden">
          <li>{total} contributions from {range}.</li>
          {C.events.map((e) => <li key={e.date}>{e.label}, {fmt(new Date(`${e.date}T00:00`), { month: 'long', day: 'numeric', year: 'numeric' })}</li>)}
        </ul>

        <div className="hm-legend" onPointerLeave={() => setFocusLevel(null)}>
          <span className="hm-note"><span className="hx-tick" aria-hidden /> Ticks mark milestone weeks. Tap a square for its day.</span>
          <span>Contributions a day</span>
          {LEVELS.map((label, l) => (
            <button key={l} className="hx-key" aria-label={`Highlight days with ${label} contributions`}
              onPointerEnter={() => setFocusLevel(l)} onFocus={() => setFocusLevel(l)} onBlur={() => setFocusLevel(null)}>
              <span className={`hx-cell hx-swatch l${l}`} aria-hidden />{label}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
