import { useState } from 'react'
import { projects, blogs, tagLabels } from '../content.js'
import { href } from '../router.js'
import './OurWork.css'

const KINDS = { Projects: projects, Blogs: blogs }
const month = (d) => new Date(`${d}T00:00`).toLocaleDateString('en', { month: 'short', year: 'numeric' })

// The work as a ruled table: name, group, stack in mono, when it started.
// The two trays switch Projects/Blogs and Ongoing/Complete.
export default function OurWork() {
  const [kind, setKind] = useState('Projects')
  const [status, setStatus] = useState('ongoing')
  const items = KINDS[kind][status]
  const isProjects = kind === 'Projects'

  return (
    <section className="section container work" id="projects">
      <div className="sec-head work-head">
        <h2 className="h2">Our work</h2>
        <div className="work-controls">
          <div className="tray" role="tablist" aria-label="Work type">
            {Object.keys(KINDS).map((k) => (
              <button key={k} role="tab" aria-selected={kind === k} onClick={() => setKind(k)}>{k}</button>
            ))}
          </div>
          <div className="tray" role="tablist" aria-label="Status">
            {['ongoing', 'complete'].map((s) => (
              <button key={s} role="tab" aria-selected={status === s} onClick={() => setStatus(s)}>
                {s === 'ongoing' ? 'Ongoing' : 'Complete'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <table className="work-table">
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">{isProjects ? 'Group' : 'Section'}</th>
            <th scope="col">{isProjects ? 'Stack' : 'Tags'}</th>
            {isProjects && <th scope="col" className="num">Started</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((p) => (
            <tr key={kind + status + p.name}>
              <th scope="row">
                <a className="row-link" href={p.slug ? href('projects', p.slug) : href('blog')}>{p.name}</a>
              </th>
              <td>{p.org}</td>
              <td>
                <span className="stack">
                  {(isProjects ? p.tech : p.tags.map((t) => tagLabels[t])).map((t) => <code key={t}>{t}</code>)}
                </span>
              </td>
              {isProjects && <td className="num">{month(p.date)}</td>}
            </tr>
          ))}
        </tbody>
      </table>

      <p className="work-more">
        <a href={href(isProjects ? 'projects' : 'blog')} className="link">View all {kind.toLowerCase()}</a>
      </p>
    </section>
  )
}
