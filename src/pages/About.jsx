import { useRef } from 'react'
import PageHero from '../components/PageHero.jsx'
import Icon from '../components/Icon.jsx'
import DotBand from '../components/DotBand.jsx'
import { about } from '../content.js'
import './About.css'

export default function About() {
  const root = useRef(null)

  return (
    <div ref={root} className="about">
      <PageHero title="Who are we?" subtitle={about.intro} />

      <section className="container about-sec ach-sec">
        <h2 className="h2">Our Achievements</h2>
        <div className="ach-grid">
          {about.achievements.map((a) => (
            <article className="card ach" key={a.label}>
              <div className="tile tile-sm"><Icon name={a.icon} size={28} /></div>
              <div className="ach-num" >{a.value}</div>
              <div className="ach-label">{a.label}</div>
            </article>
          ))}
        </div>
      </section>

      <section className="container about-sec has-dots">
        <DotBand seed={3} />
        <h2 className="h2">Upcoming Events</h2>
        <div className="timeline">
          <span className="tl-line" aria-hidden />
          {about.events.map((e) => (
            <article className="tl-item" key={e.title}>
              <span className="tl-date">{e.date}</span>
              <span className="tl-dot" aria-hidden />
              <div className="card tl-card">
                <h3>{e.title}</h3>
                <p>{e.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="container about-sec quotes-sec">
        <h2 className="h2">What Our Members Say</h2>
        <div className="quotes">
          {about.testimonials.map((t) => (
            <figure className="card quote" key={t.name}>
              <div className="quote-avatar"><Icon name="quote-avatar" size={34} /></div>
              <div>
                <blockquote>{t.quote}</blockquote>
                <figcaption>
                  <strong>{t.name}</strong>
                  <span>{t.role}</span>
                </figcaption>
              </div>
              <span className="quote-mark" aria-hidden>“</span>
            </figure>
          ))}
        </div>
      </section>
    </div>
  )
}
