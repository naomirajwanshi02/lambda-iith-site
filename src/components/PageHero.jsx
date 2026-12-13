import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import './PageHero.css'

/** Big centred page title (84px in Figma) with letter-by-letter rise, a subtitle and optional extras below. */
export default function PageHero({ title, subtitle, children, above }) {
  const root = useRef(null)
  useGSAP(() => {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
    tl.from('.ph-above', { y: 14, opacity: 0, duration: 0.8 })
      .from('.ph-title .ch', { yPercent: 110, opacity: 0, duration: 1, stagger: 0.035 }, 0.05)
      .from('.ph-sub', { y: 16, opacity: 0, duration: 0.9 }, 0.3)
      .from('.ph-extra > *', { y: 18, opacity: 0, duration: 0.7, stagger: 0.03 }, 0.4)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) tl.progress(1)
  }, { scope: root })

  return (
    <header className="page-hero" ref={root}>
      {above && <div className="ph-above">{above}</div>}
      <h1 className="ph-title" aria-label={title}>
        {title.split(/(\s)/).map((word, wi) =>
          word === ' ' ? <span key={wi} className="ph-space"> </span> : (
            <span className="ph-word" key={wi} aria-hidden>
              {[...word].map((c, i) => <span className="ch-mask" key={i}><span className="ch">{c}</span></span>)}
            </span>
          ))}
      </h1>
      {subtitle && <p className="ph-sub">{subtitle}</p>}
      {children && <div className="ph-extra">{children}</div>}
    </header>
  )
}
