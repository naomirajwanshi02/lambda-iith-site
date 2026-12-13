import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import PageHero from '../components/PageHero.jsx'
import Icon from '../components/Icon.jsx'
import { team, teamYears } from '../content.js'
import { attachTilt } from '../hooks/useTilt.js'
import { scroller } from '../router.js'
import './Team.css'

export default function Team() {
  const root = useRef(null)
  const [year, setYear] = useState(teamYears[0])
  const sections = team[year]
  const [active, setActive] = useState(sections[0].id)

  useGSAP(() => {
    // each section: cards pop in as it scrolls into view, and it becomes the active sidebar link
    gsap.utils.toArray('.tm-sec', root.current).forEach((sec) => {
      gsap.from(sec.querySelectorAll('.member'), {
        y: 50, opacity: 0, scale: 0.94, duration: 0.9, stagger: 0.05, ease: 'expo.out',
        scrollTrigger: { trigger: sec, start: 'top 85%' },
      })
      ScrollTrigger.create({
        trigger: sec, start: 'top 45%', end: 'bottom 45%',
        onToggle: (self) => self.isActive && setActive(sec.id),
      })
    })
    gsap.from('.tm-side', { x: -40, opacity: 0, duration: 1, ease: 'expo.out', delay: 0.3 })
    return attachTilt(root.current, { max: 8, lift: 14 })
  }, { scope: root, dependencies: [year] })

  // the little indicator bar slides to the active link
  useGSAP(() => {
    const link = root.current.querySelector(`.tm-link[data-id="${active}"]`)
    if (link) gsap.to('.tm-ind', { y: link.offsetTop, height: link.offsetHeight, duration: 0.5, ease: 'expo.out' })
  }, { scope: root, dependencies: [active, year] })

  const go = (id) => (e) => { e.preventDefault(); scroller.to(document.getElementById(id)) }

  return (
    <div ref={root} className="team">
      <PageHero title="Meet the team" subtitle="The people who design, build and ship everything Lambda makes.">
        <label className="tm-year">
          <span className="sr-only">Year</span>
          <select value={year} onChange={(e) => setYear(e.target.value)}>
            {teamYears.map((y) => <option key={y}>{y}</option>)}
          </select>
        </label>
      </PageHero>

      <div className="container tm-layout">
        <aside className="tm-side" aria-label="Team sections">
          <span className="tm-ind" aria-hidden />
          {sections.map((s) => (
            <a key={s.id} data-id={s.id} href={`#${s.id}`} onClick={go(s.id)}
              className={`tm-link ${active === s.id ? 'on' : ''}`} aria-current={active === s.id ? 'true' : undefined}>
              {s.title}<span className="tm-n">{s.members.length}</span>
            </a>
          ))}
          <button className="tm-top" onClick={() => scroller.to(0)}>↑ Back to top</button>
        </aside>

        <div className="tm-main">
          {sections.map((s) => (
            <section className="tm-sec" id={s.id} key={year + s.id}>
              <h2 className="h2 tm-h">{s.title}</h2>
              <div className="tm-grid">
                {s.members.map((m, i) => (
                  <article className="card member" key={i}>
                    <div className="mb-avatar"><Icon name="avatar" size={44} /></div>
                    <h3 className="mb-name">{m.name}</h3>
                    <div className="mb-role">{m.role}</div>
                    <div className="mb-links">
                      <a href={m.email} aria-label={`Email ${m.name}`}><Icon name="email" size={17} /></a>
                      <a href={m.github} aria-label={`${m.name} on GitHub`}><Icon name="github" size={17} /></a>
                      <a href={m.linkedin} aria-label={`${m.name} on LinkedIn`}><Icon name="linkedin" size={17} /></a>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
