import { useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import PageHero from '../components/PageHero.jsx'
import Icon from '../components/Icon.jsx'
import { blogIntro, blogTags, blogPosts } from '../content.js'
import { attachTilt } from '../hooks/useTilt.js'
import './Blog.css'

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

export default function Blog() {
  const root = useRef(null)
  const list = useRef(null)
  const [tags, setTags] = useState([])
  const [order, setOrder] = useState('new')

  const posts = useMemo(() => {
    const hit = tags.length ? blogPosts.filter((p) => tags.every((t) => p.tags.includes(t))) : blogPosts
    return [...hit].sort((a, b) => (order === 'new' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)))
  }, [tags, order])

  const toggle = (t) => setTags((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]))

  // posts cascade in whenever the filter or sort changes
  useGSAP(() => {
    gsap.fromTo(list.current.children, { y: 36, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.75, stagger: 0.06, ease: 'expo.out' })
    return attachTilt(list.current, { max: 2.5, lift: 6 })
  }, { dependencies: [posts], scope: root })

  return (
    <div ref={root} className="blog">
      <PageHero title="Blog" subtitle={blogIntro}>
        {blogTags.map((t) => (
          <button key={t} className={`fchip ${tags.includes(t) ? 'on' : ''}`} aria-pressed={tags.includes(t)} onClick={() => toggle(t)}>
            {t}{tags.includes(t) && <span className="x" aria-hidden>×</span>}
          </button>
        ))}
      </PageHero>

      <section className="container blog-body">
        <div className="blog-bar">
          <span className="blog-count">
            Showing {posts.length} of {blogPosts.length} posts
            {tags.length > 0 && <button className="blog-clear" onClick={() => setTags([])}>Clear filters</button>}
          </span>
          <label className="blog-sort">
            <span>Sort</span>
            <select value={order} onChange={(e) => setOrder(e.target.value)}>
              <option value="new">Newest first</option>
              <option value="old">Oldest first</option>
            </select>
          </label>
        </div>

        <div className="blog-list" ref={list}>
          {posts.length === 0 && <p className="blog-empty">No posts have all of those tags yet. Try removing one.</p>}
          {posts.map((p) => (
            <article className="card post" key={p.title}>
              <div className="post-meta"><Icon name="calendar" size={16} />{fmtDate(p.date)}</div>
              <h2 className="post-title">{p.title}</h2>
              <p className="post-blurb">{p.blurb}</p>
              <div className="post-tags">
                {p.tags.map((t) => (
                  <button key={t} className={`ptag ${tags.includes(t) ? 'on' : ''}`} onClick={() => toggle(t)}>#{t}</button>
                ))}
              </div>
              <span className="post-arrow" aria-hidden>→</span>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
