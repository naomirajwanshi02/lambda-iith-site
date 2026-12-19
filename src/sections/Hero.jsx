import { hero, pillars } from '../content.js'
import Icon from '../components/Icon.jsx'
import DitherField from '../components/DitherField.jsx'
import DotBand from '../components/DotBand.jsx'
import { href } from '../router.js'
import './Hero.css'

// Field hero, on near-black: the name, one sentence and two keys on the left;
// behind it a garden in purple dither around the λ (components/DitherField.jsx).
// Below it, what the club does, as one ruled row of four.
export default function Hero() {
  return (
    <>
      <section className="hero graphite" id="top">
        <div className="hero-field" aria-hidden><DitherField avoid=".hero-copy" /></div>
        <div className="container hero-inner">
          <div className="hero-copy">
            <h1 className="hero-title">{hero.title}</h1>
            <p className="lead">{hero.lines[0]}</p>
            <div className="hero-actions">
              <a className="key key--primary" href={href('projects')}>See our projects</a>
              <a className="key" href={href('team')}>Meet the team</a>
            </div>
          </div>
        </div>
      </section>

      <section className="section container what has-dots" aria-labelledby="what-h">
        <DotBand seed={1} />
        <div className="sec-head">
          <h2 className="h2" id="what-h">What we do</h2>
          <p>{hero.lines[1]}</p>
        </div>
        <ul className="pillars">
          {pillars.map((p) => (
            <li className="pillar" key={p.title}>
              <div className="pillar-head"><Icon name={p.icon} size={20} /><h3>{p.title}</h3></div>
              <p>{p.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
