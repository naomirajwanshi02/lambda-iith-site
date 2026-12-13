import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import Icon from '../components/Icon.jsx'
import { projectsList } from '../content.js'
import { attachTilt, revealOnScroll } from '../hooks/useTilt.js'
import { href } from '../router.js'
import { TechChip } from './Projects.jsx'
import { fmtDate } from './Blog.jsx'
import './Projects.css'

export default function ProjectPage({ slug }) {
  const root = useRef(null)
  const i = projectsList.findIndex((p) => p.slug === slug)
  const p = projectsList[i]

  useGSAP(() => {
    if (!p) return
    // title slides up word by word, then meta/tags/buttons follow
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .from('.pp-back', { x: -30, opacity: 0, duration: 0.8 })
      .from('.pp-org', { y: 20, opacity: 0, duration: 0.8 }, 0.1)
      .from('.pp-title', { yPercent: 60, opacity: 0, duration: 1.1 }, 0.15)
      .from('.pp-meta > *, .pp-tags > *, .pp-actions > *', { y: 20, opacity: 0, duration: 0.8, stagger: 0.05 }, 0.35)
    revealOnScroll('.pp-body, .pp-next', root.current)
    return attachTilt(root.current, { max: 3 })
  }, { scope: root, dependencies: [slug] })

  if (!p) {
    return (
      <div className="pp pp-missing">
        <h1 className="pp-title">Project not found</h1>
        <p>We couldn’t find a project called “{slug}”.</p>
        <a className="btn btn-primary" href={href('projects')}>See all projects</a>
      </div>
    )
  }

  const prev = projectsList[(i - 1 + projectsList.length) % projectsList.length]
  const next = projectsList[(i + 1) % projectsList.length]

  return (
    <article ref={root} className="pp">
      <a className="pp-back" href={href('projects')}>All projects</a>
      <div className="pp-org">{p.org}</div>
      <h1 className="pp-title">{p.name}</h1>
      <div className="pp-meta">
        <span><Icon name="calendar" size={16} />{fmtDate(p.date)}</span>
        <span><Icon name="clock" size={16} />{p.read}</span>
        <span className={`pj-badge ${p.status}`} style={{ marginTop: 0 }}>{p.status === 'ongoing' ? 'Ongoing' : 'Complete'}</span>
      </div>
      <div className="pp-tags">{p.tech.map((t) => <TechChip t={t} key={t} />)}</div>
      <div className="pp-actions">
        <a className="btn btn-primary" href={p.demo} target="_blank" rel="noreferrer"><Icon name="web" size={18} />Live demo</a>
        <a className="btn btn-ghost" href={p.repo} target="_blank" rel="noreferrer"><Icon name="github" size={18} />Repository</a>
      </div>

      <div className="card pp-body">
        <h2>{p.summary}</h2>
        <p>{p.body}</p>
        <p>{p.body}</p>
      </div>

      <nav className="pp-nav" aria-label="More projects">
        <a className="card pp-next" href={href('projects', prev.slug)}><small>Previous project</small><strong>{prev.name}</strong></a>
        <a className="card pp-next right" href={href('projects', next.slug)}><small>Next project</small><strong>{next.name}</strong></a>
      </nav>
    </article>
  )
}
