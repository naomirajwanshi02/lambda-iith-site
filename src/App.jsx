import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import ScrollProgress from './components/ScrollProgress.jsx'
import AsciiSky from './components/AsciiSky.jsx'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import { useRoute, scroller } from './router.js'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Blog from './pages/Blog.jsx'
import Projects from './pages/Projects.jsx'
import ProjectPage from './pages/ProjectPage.jsx'
import Team from './pages/Team.jsx'
const TITLES = { home: 'Lambda IITH', about: 'About', blog: 'Blog', projects: 'Projects', team: 'Team' }

function pick(route) {
  if (route.page === 'about') return <About />
  if (route.page === 'blog') return <Blog />
  if (route.page === 'projects') return route.param ? <ProjectPage slug={route.param} /> : <Projects />
  if (route.page === 'team') return <Team />
  return <Home />
}

export default function App() {
  const route = useRoute()
  const [shown, setShown] = useState(route)
  const main = useRef(null)

  // buttery smooth scrolling, kept in sync with GSAP ScrollTrigger
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ lerp: 0.09 })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    scroller.to = (target, opts) => lenis.scrollTo(target, { offset: -80, duration: 1.4, ...opts })
    return () => { gsap.ticker.remove(tick); lenis.destroy() }
  }, [])

  // page change: current page fades + lifts away, jump to top, new page rises in
  useEffect(() => {
    if (route.path === shown.path) return
    const out = gsap.to(main.current, {
      opacity: 0, duration: 0.18, ease: 'power2.in',
      onComplete: () => { scroller.to(0, { immediate: true }); setShown(route) },
    })
    return () => out.kill()
  }, [route, shown.path])

  useLayoutEffect(() => {
    document.title = shown.page === 'home' ? 'Lambda IITH: the software club of IIT Hyderabad' : `${TITLES[shown.page] ?? 'Lambda'} · Lambda IITH`
    // Cobalt: a plain cross-fade between pages, nothing travels
    gsap.fromTo(main.current, { opacity: 0 }, { opacity: 1, duration: 0.22, ease: 'power1.out', clearProps: 'opacity' })
    requestAnimationFrame(() => ScrollTrigger.refresh())
  }, [shown.path])

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to main content</a>
      <AsciiSky />
      <ScrollProgress page={shown.path} />
      <Header page={route.page} />
      <main id="main" tabIndex={-1} ref={main} key={shown.path}>
        {pick(shown)}
      </main>
      <Footer />
    </>
  )
}
