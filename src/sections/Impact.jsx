import { impact } from '../content.js'
import Icon from '../components/Icon.jsx'
import './Impact.css'

// The four figures, set large in one ruled row. The numbers are the club's own,
// carried over from the old page: check them before this goes live.
export default function Impact() {
  return (
    <section className="section container impact" id="impact">
      <div className="sec-head">
        <h2 className="h2">Our impact</h2>
      </div>
      <ul className="impact-row">
        {impact.map((s) => (
          <li className="impact-item" key={s.title}>
            <p className="impact-num num">{s.value}{s.suffix}</p>
            <div className="impact-head"><Icon name={s.icon} size={18} /><h3>{s.title}</h3></div>
            <p className="impact-body">{s.body}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
