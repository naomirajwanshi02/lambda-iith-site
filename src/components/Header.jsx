import Logo from './Logo.jsx'
import { href } from '../router.js'
import './Header.css'

const NAV = ['Home', 'About', 'Blog', 'Projects', 'Team']

// Cobalt: an edge-aligned bar on a hairline. Wordmark left, the five links.
// The active link carries the one cobalt rule. The site is dark only for now.
export default function Header({ page = 'home' }) {
  const active = NAV.find((n) => n.toLowerCase() === page) ?? 'Home'

  return (
    <>
      <div className="header-wrap">
        <header className="header container">
          <a href={href('home')} className="brand" aria-label="Lambda IITH home">
            <span className="brand-mark"><Logo size={26} /></span>
            <span className="brand-name">Lambda IITH</span>
          </a>

          <nav className="nav" aria-label="Primary navigation">
            {NAV.map((n) => (
              <a key={n} href={href(n.toLowerCase())} className={n === active ? 'is-active' : ''} aria-current={n === active ? 'page' : undefined}>
                {n}
              </a>
            ))}
          </nav>
          <span aria-hidden />
        </header>
      </div>
    </>
  )
}
