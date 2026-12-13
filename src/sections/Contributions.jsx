import { useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { contributions as C } from '../content.js'
import './Contributions.css'

const levelOf = (n) => (n === 0 ? 0 : n <= 1 ? 1 : n <= 3 ? 2 : n <= 5 ? 3 : 4)
// same "random" numbers every load, so the placeholder grid doesn't jump around
function seeded(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647 }
const fmt = (d, o) => d.toLocaleDateString('en', o)
const weekIndex = (date, start) => Math.floor((date - start) / (7 * 864e5))

function buildGrid() {
  const rand = seeded(42)
  const end = new Date(`${C.end}T00:00`)
  end.setDate(end.getDate() + ((7 - end.getDay()) % 7)) // run to Sunday
  const start = new Date(end)
  start.setDate(end.getDate() - (C.weeks * 7 - 1)) // a Monday
  const weekStart = (w) => { const d = new Date(start); d.setDate(start.getDate() + w * 7); return d }

  // milestones by week; each lifts the band it belongs to (all bands for a milestone)
  const marks = {}
  for (const e of C.events) {
    const w = weekIndex(new Date(`${e.date}T00:00`), start)
    if (w >= 0 && w < C.weeks) (marks[w] ||= []).push(e)
  }
  let total = 0
  let r = 0
  const bands = C.bands.map((b) => ({
    ...b,
    rows: b.rows.map((name, ri) => ({
      name,
      r: r++,
      cells: Array.from({ length: C.weeks }, (_, w) => {
        const hot = (marks[w] || []).some((e) => e.type === 'milestone' || e.type === b.type)
        // a slow seasonal swell, a little noise, and a lift in a milestone's week
        const swell = 0.5 + 0.5 * Math.sin((w / C.weeks) * Math.PI * 2 + ri)
        let n = Math.floor(rand() ** 1.5 * (3 + swell * 5) * b.rate)
        if (hot) n += 3 + Math.floor(rand() * 3)
        total += n
        return { n, level: levelOf(n), w }
      }),
    })),
  }))
  return { bands, marks, total, start, end, weekStart }
}

// The year as a woven block: one square per kind of work per week, packed edge
// to edge, in three purple bands (build, make, share), darker for busier weeks.
// Milestones are ticks above their week. Hover a square for its count; click one
// and a wave runs out from it, through the block and on across the page.
export default function Contributions() {
  const root = useRef(null)
  const block = useRef(null)
  const [tip, setTip] = useState(null)
  const [focusLevel, setFocusLevel] = useState(null)
  const { bands, marks, total, start, end, weekStart } = useMemo(buildGrid, [])
  const range = `${fmt(start, { month: 'short', day: 'numeric', year: 'numeric' })} to ${fmt(end, { month: 'short', day: 'numeric', year: 'numeric' })}`
  const rows = bands.flatMap((b) => b.rows)

  // the page's one reveal: the block weaves in week by week as the panel arrives
  useGSAP(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cells = gsap.utils.toArray('.hx .hx-cell', root.current)
    gsap.from(cells, {
      opacity: 0, duration: 0.3, ease: 'none', clearProps: 'opacity',
      stagger: (i, el) => Number(el.dataset.w) * 0.018,
      scrollTrigger: { trigger: '.contrib-card', start: 'top 75%' },
    })
  }, { scope: root })

  const cellAt = (e) => e.target.closest?.('.hx .hx-cell')
  const onClick = (e) => {
    const el = cellAt(e)
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = el.getBoundingClientRect()
    window.dispatchEvent(new CustomEvent('lambda:wave', { detail: { x: r.left + r.width / 2, y: r.top + r.height / 2 } }))
    const cw = Number(el.dataset.w), cr = Number(el.dataset.r)
    block.current.querySelectorAll('.hx-cell').forEach((c) => {
      c.style.setProperty('--d', `${Math.hypot(Number(c.dataset.w) - cw, Number(c.dataset.r) - cr) * 22}ms`)
      c.classList.remove('rip'); void c.offsetWidth; c.classList.add('rip')
    })
  }
  const onMove = (e) => {
    const el = cellAt(e)
    if (!el) return setTip(null)
    const b = block.current.getBoundingClientRect(), r = el.getBoundingClientRect()
    const row = rows[Number(el.dataset.r)], w = Number(el.dataset.w)
    setTip({ x: r.left - b.left + r.width / 2, y: r.top - b.top, row: row.name, n: row.cells[w].n, week: weekStart(w), events: marks[w] })
  }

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
          <div className="hx" ref={block} style={{ '--weeks': C.weeks }} onPointerMove={onMove} onPointerLeave={() => setTip(null)} onClick={onClick} aria-hidden>
            <div className="hx-row hx-marks">
              <span className="hx-label" />
              <div className="hx-cells">
                {Array.from({ length: C.weeks }, (_, w) => <span key={w} className={marks[w] ? 'on' : ''} />)}
              </div>
            </div>

            {bands.map((b) => (
              <div className="hx-band" key={b.name} style={{ '--h': b.hue }}>
                <span className="hx-band-name">{b.name}</span>
                {b.rows.map((row) => (
                  <div className="hx-row" key={row.name}>
                    <span className="hx-label">{row.name}</span>
                    <div className="hx-cells">
                      {row.cells.map((c) => (
                        <span key={c.w} data-w={c.w} data-r={row.r}
                          className={`hx-cell l${c.level} ${focusLevel === c.level ? 'match' : ''}`}
                          onAnimationEnd={(e) => e.currentTarget.classList.remove('rip')} />
                      ))}
                    </div>
                  </div>
                ))}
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
              <div className="tip" style={{ left: tip.x, top: tip.y }}>
                <strong>{tip.n} {tip.row.toLowerCase()}</strong>
                <span>week of {fmt(tip.week, { month: 'short', day: 'numeric' })}{tip.events ? `, ${tip.events.map((e) => e.label).join(', ')}` : ''}</span>
              </div>
            )}
          </div>
        </div>

        {/* the same story for screen readers: totals per row and the milestones */}
        <ul className="visually-hidden">
          {bands.map((b) => <li key={b.name}>{b.name}: {b.rows.map((r) => `${r.name} ${r.cells.reduce((s, c) => s + c.n, 0)}`).join(', ')}</li>)}
          {C.events.map((e) => <li key={e.date}>{e.label}, {fmt(new Date(`${e.date}T00:00`), { month: 'long', day: 'numeric', year: 'numeric' })}</li>)}
        </ul>

        <div className="hm-legend" onPointerLeave={() => setFocusLevel(null)}>
          <span className="hm-note"><span className="hx-tick" aria-hidden /> Ticks mark milestone weeks. Click a square.</span>
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((l) => (
            <button key={l} className={`hx-cell hx-swatch l${l}`} style={{ '--h': 300 }} aria-label={`Highlight level ${l} weeks`}
              onPointerEnter={() => setFocusLevel(l)} onFocus={() => setFocusLevel(l)} onBlur={() => setFocusLevel(null)} />
          ))}
          <span>More</span>
        </div>
      </div>
    </section>
  )
}
