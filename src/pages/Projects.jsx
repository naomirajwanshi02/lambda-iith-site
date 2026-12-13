import { useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import PageHero from '../components/PageHero.jsx'
import Icon from '../components/Icon.jsx'
import { projectsList, projectTech, projectsIntro } from '../content.js'
import { attachTilt } from '../hooks/useTilt.js'
import { href } from '../router.js'
import '../sections/OurWork.css'
import './Projects.css'

// only these techs have an icon in src/assets/icons; the rest show as text chips
const ICONS = new Set(['react', 'typescript'])
export const TechChip = ({ t }) => (
  <span className="chip">{ICONS.has(t.toLowerCase()) && <Icon name={t.toLowerCase()} size={16} />}{t}</span>
)

export default function Projects() {
  const root = useRef(null)
  const grid = useRef(null)
  const [tech, setTech] = useState([])
  const [status, setStatus] = useState('all')

  const items = useMemo(() => projectsList.filter((p) =>
    (status === 'all' || p.status === status) && tech.every((t) => p.tech.includes(t))), [tech, status])

  const toggle = (t) => setTech((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]))

  useGSAP(() => {
    gsap.fromTo(grid.current.children, { y: 40, opacity: 0, rotateX: -12, scale: 0.96 },
      { y: 0, opacity: 1, rotateX: 0, scale: 1, duration: 0.8, stagger: 0.06, ease: 'expo.out' })
    return attachTilt(grid.current)
  }, { dependencies: [items], scope: root })

  return (
    <div ref={root} className="projects-page">
      <PageHero title="Our Projects" subtitle={projectsIntro}>
        {projectTech.map((t) => (
          <button key={t} className={`fchip ${tech.includes(t) ? 'on' : ''}`} aria-pressed={tech.includes(t)} onClick={() => toggle(t)}>
            {t}{tech.includes(t) && <span className="x" aria-hidden>×</span>}
          </button>
        ))}
      </PageHero>

      <section className="container pj-body">
        <div className="pj-bar">
          <div className="status" role="tablist" aria-label="Status">
            {[['all', 'All'], ['ongoing', 'Ongoing'], ['complete', 'Complete']].map(([k, l]) => (
              <button key={k} role="tab" aria-selected={status === k} className={status === k ? 'on' : ''} onClick={() => setStatus(k)}>{l}</button>
            ))}
          </div>
          <span className="pj-count">{items.length} project{items.length === 1 ? '' : 's'}</span>
        </div>

        <div className="work-grid pj-grid" ref={grid}>
          {items.length === 0 && <p className="pj-empty">Nothing uses all of those yet. <button onClick={() => setTech([])}>Clear filters</button></p>}
          {items.map((p) => (
            <a href={href('projects', p.slug)} className="card work-card" key={p.slug}>
              <span className="work-glow" aria-hidden />
              <span className="work-org">{p.org}</span>
              <span className="work-name">{p.name}</span>
              <span className="work-arrow" aria-hidden>↗</span>
              <span className={`pj-badge ${p.status}`}>{p.status === 'ongoing' ? 'Ongoing' : 'Complete'}</span>
              <span className="work-tags">{p.tech.slice(0, 3).map((t) => <TechChip t={t} key={t} />)}</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}
