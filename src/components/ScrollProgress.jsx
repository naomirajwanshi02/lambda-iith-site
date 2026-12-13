import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

/** Thin gradient bar along the top that fills as you scroll down the page. */
export default function ScrollProgress({ page }) {
  const bar = useRef(null)
  useGSAP(() => {
    gsap.fromTo(bar.current, { scaleX: 0 }, {
      scaleX: 1, ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.4 },
    })
  }, { dependencies: [page] })
  return <div className="scroll-progress" ref={bar} aria-hidden />
}
