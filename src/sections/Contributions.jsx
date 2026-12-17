import { useMemo } from 'react'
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

// A year of days packed edge to edge: weekday rows, week columns, deeper purple
// for busier days. A still picture: nothing moves and nothing responds to the pointer.
export default function Contributions() {
  const { rows, total, start, end } = useMemo(buildGrid, [])
  const range = `${fmt(start, { month: 'short', day: 'numeric', year: 'numeric' })} to ${fmt(end, { month: 'short', day: 'numeric', year: 'numeric' })}`
  const weekStart = (w) => rows[0][w].date

  return (
    <section className="section container" id="contributions">
      <div className="sec-head">
        <h2 className="h2">Our contributions</h2>
        <p>{C.blurb}</p>
      </div>

      <div className="contrib-card card">
        <div className="hm-head">
          <p className="hm-title"><strong className="num">{total.toLocaleString()}</strong> contributions</p>
          <p className="hm-range">{range}</p>
        </div>

        <div className="hm-scroll">
          <div className="hx" style={{ '--weeks': C.weeks }} aria-hidden>
            {rows.map((row, d) => (
              <div className="hx-row" key={d}>
                <span className="hx-label">{d % 2 === 0 ? DAYS[d] : ''}</span>
                <div className="hx-cells">
                  {row.map((c) => (
                    <span key={c.w} className={`hx-cell l${c.level}`} />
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
          </div>
        </div>

        {/* the same story for screen readers */}
        <ul className="visually-hidden">
          <li>{total} contributions from {range}.</li>
        </ul>

        <div className="hm-legend">
          <span className="hm-scale">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((l) => <span key={l} className={`hx-cell hx-swatch l${l}`} aria-hidden />)}
            <span>More</span>
          </span>
        </div>
      </div>
    </section>
  )
}
