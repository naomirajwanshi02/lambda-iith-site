import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import PageHero from '../components/PageHero.jsx'
import Icon from '../components/Icon.jsx'
import { about } from '../content.js'
import { attachTilt, revealOnScroll } from '../hooks/useTilt.js'
import './About.css'

export default function About() {
  const root = useRef(null)

  useGSAP(() => {
    revealOnScroll('.about-sec > .h2', root.current)

    // achievements: cards rise in, numbers count up
    gsap.from('.ach', { y: 70, opacity: 0, duration: 1.1, stagger: 0.09, ease: 'expo.out',
      scrollTrigger: { trigger: '.ach-grid', start: 'top 85%' } })
    gsap.utils.toArray('.ach-num', root.current).forEach((el) => {
      const o = { v: 0 }
      gsap.to(o, { v: +el.dataset.value, duration: 1.8, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 92%' },
        onUpdate: () => { el.textContent = Math.round(o.v) } })
    })

    // timeline: the line grows with scroll; each event slides in from the right as its dot lights up
    gsap.fromTo('.tl-line', { scaleY: 0 }, { scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 60%', scrub: true } })
    gsap.utils.toArray('.tl-item', root.current).forEach((item) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: item, start: 'top 78%' } })
      tl.from(item.querySelector('.tl-dot'), { scale: 0, duration: 0.5, ease: 'back.out(3)' })
        .from(item.querySelector('.tl-date'), { x: -20, opacity: 0, duration: 0.6, ease: 'expo.out' }, 0)
        .from(item.querySelector('.tl-card'), { x: 80, opacity: 0, duration: 1, ease: 'expo.out' }, 0.05)
    })

    // testimonials fly in from opposite sides
    gsap.from('.quote', { x: (i) => (i % 2 ? 120 : -120), opacity: 0, duration: 1.2, ease: 'expo.out',
      scrollTrigger: { trigger: '.quotes', start: 'top 85%' } })

    return attachTilt(root.current, { max: 5 })
  }, { scope: root })

  return (
    <div ref={root} className="about">
      <PageHero title="Who are we?" subtitle={about.intro} />

      <section className="container about-sec ach-sec">
        <h2 className="h2">Our Achievements</h2>
        <div className="ach-grid">
          {about.achievements.map((a) => (
            <article className="card ach" key={a.label}>
              <div className="tile tile-sm"><Icon name={a.icon} size={28} /></div>
              <div className="ach-num" data-value={a.value}>0</div>
              <div className="ach-label">{a.label}</div>
            </article>
          ))}
        </div>
      </section>

      <section className="container about-sec">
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
